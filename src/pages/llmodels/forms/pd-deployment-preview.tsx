import { backendDisplayName } from '@/pages/backends/config/backend-kind';
import { LabelInfo, Select as SealSelect } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Button, Flex, Form, Modal, Switch, Typography } from 'antd';
import { createStyles } from 'antd-style';
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type Ref
} from 'react';
import { createPortal } from 'react-dom';
import {
  queryPDRecipes,
  resolvePDDeployment,
  type PDDeploymentDraft,
  type PDDeploymentResolution,
  type PDResolvedPlan
} from '../apis/pd-deployments';
import { RoleLabelMap, RoleOrder } from '../config';
import type {
  DisaggregationSpec,
  PDPlanCommit,
  PDTopology,
  RoleFormItem
} from '../config/types';
import {
  commitFromPDPreview,
  pdDraftFingerprint,
  pdPreviewTokenExpired,
  requiresPDBinding
} from '../utils/pd-write-intent';
import PDPreviewResult, {
  getPDAdvisoryMessageKey,
  groupReasons,
  isInlinePDAdvisory,
  isLowNoisePDMetadata
} from './pd-preview-result';
import { rolesForTopology } from './roles/transform';

const kvEvents = 'kv_event_routing';
const previewDelay = 250;

const useStyles = createStyles(({ css }) => ({
  choices: css`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
    gap: var(--ant-margin-sm);
    > * {
      min-width: 0;
    }
    .ant-select {
      width: 100%;
    }
  `,
  feature: css`
    border: 1px solid var(--ant-color-border);
    border-radius: var(--ant-border-radius-lg, 8px);
    padding: 12px 16px;
    min-height: 54px;
    > .label-text {
      min-width: 0;
      white-space: normal;
      overflow-wrap: anywhere;
    }
  `,
  hint: css`
    font-size: var(--ant-font-size-sm);
  `
}));

function hasPreviewInputs({ deployment }: PDDeploymentDraft) {
  const source = {
    huggingface: deployment.huggingface_repo_id,
    model_scope: deployment.model_scope_model_id,
    local_path: deployment.local_path
  };
  return !!(
    deployment.name?.trim() &&
    deployment.disaggregation?.mode &&
    deployment.cluster_id &&
    deployment.source &&
    source[deployment.source as keyof typeof source]?.trim()
  );
}

function pdRecipeEvaluationKey({ deployment, model_id }: PDDeploymentDraft) {
  const {
    cluster_id,
    source,
    huggingface_repo_id,
    model_scope_model_id,
    local_path,
    disaggregation,
    backend,
    backend_version,
    image_name,
    run_command,
    backend_parameters,
    env,
    extended_kv_cache,
    distributed_inference_across_workers,
    roles
  } = deployment as Record<string, any>;
  return pdDraftFingerprint({
    model_id,
    deployment: {
      cluster_id,
      source,
      huggingface_repo_id,
      model_scope_model_id,
      local_path,
      disaggregation,
      backend,
      backend_version,
      image_name,
      run_command,
      backend_parameters,
      env,
      extended_kv_cache,
      distributed_inference_across_workers,
      roles: Array.isArray(roles)
        ? roles.map((role: Record<string, any>) => ({
            name: role.name,
            backend: role.backend,
            backend_version: role.backend_version,
            image_name: role.image_name,
            run_command: role.run_command,
            backend_parameters: role.backend_parameters,
            env: role.env,
            extended_kv_cache: role.extended_kv_cache,
            default_suppressions: role.default_suppressions,
            worker_selector: role.worker_selector,
            gpu_selector: role.gpu_selector,
            gpu_type_selector: role.gpu_type_selector
          }))
        : roles
    } as PDDeploymentDraft['deployment']
  });
}

function roleSelection({ deployment, model_id }: PDDeploymentDraft) {
  const {
    roles,
    backend,
    backend_version,
    image_name,
    run_command,
    cluster_id,
    disaggregation
  } = deployment;
  return JSON.stringify({
    model_id,
    cluster_id,
    disaggregation,
    backend,
    backend_version,
    image_name,
    run_command,
    roles: roles
      ?.filter(
        (role) =>
          (role.name !== 'kv-conductor' && role.name !== 'kv_conductor') ||
          Boolean(role.image_name?.trim() || role.run_command?.trim())
      )
      .map((role) => [
        role.name,
        role.backend,
        role.backend_version,
        role.image_name,
        role.run_command
      ])
  });
}

function routerVersion(
  plan: PDResolvedPlan | null | undefined,
  bundledLabel: string,
  standaloneLabel: string
) {
  const router = plan?.roles?.router;
  const backend = router?.backend
    ? backendDisplayName(router.backend, 'router')
    : undefined;
  const source =
    router?.image_source === 'engine' || router?.image_source === 'runner'
      ? bundledLabel
      : router?.image_name
        ? standaloneLabel
        : undefined;
  return (
    [backend, router?.backend_version, source].filter(Boolean).join(' · ') ||
    '—'
  );
}

export interface PDPlanReview {
  attempted: boolean;
  reviewForSave: () => Promise<{
    handled: boolean;
    commit?: PDPlanCommit;
    legacyAllowed?: boolean;
    warning?: string;
  }>;
}

interface Props {
  buildDraft: () => PDDeploymentDraft;
  deferInitialPreview?: boolean;
  evaluationContainer?: HTMLElement | null;
  expectedSavedRevision?: number;
  onPlanChange: (plan?: PDResolvedPlan) => void;
  onRecipesChange?: (
    recipes?: Awaited<ReturnType<typeof queryPDRecipes>>['items']
  ) => void;
  onRouterFamiliesChange: (families?: string[]) => void;
  onTopologyChange?: (topology: PDTopology) => void;
  saveReviewRef?: Ref<PDPlanReview>;
}

export default function PDDeploymentPreview({
  buildDraft,
  deferInitialPreview = false,
  evaluationContainer,
  expectedSavedRevision,
  onPlanChange,
  onRecipesChange,
  onRouterFamiliesChange,
  onTopologyChange,
  saveReviewRef
}: Props) {
  const intl = useIntl();
  const { styles } = useStyles();
  const label = (key: string) =>
    intl.formatMessage({ id: `models.form.pd.preview.${key}` });
  const form = Form.useFormInstance();
  Form.useWatch([], { form, preserve: true });
  const reviewAnchor = useRef<HTMLDivElement>(null);
  const evaluationAnchor = useRef<HTMLDivElement>(null);
  const topologyHintId = useId();
  const draft = buildDraft();
  const intent = draft.deployment.disaggregation;
  const fingerprint = pdDraftFingerprint(draft);
  const recipeKey = pdRecipeEvaluationKey(draft);
  const selection = roleSelection(draft);
  const initialRecipeKeyRef = useRef<string>();
  const requestRef = useRef<{
    fingerprint: string;
    controller: AbortController;
    pending?: Promise<PDDeploymentResolution | undefined>;
  }>();
  const [available, setAvailable] = useState<boolean>();
  const [recipes, setRecipes] =
    useState<Awaited<ReturnType<typeof queryPDRecipes>>>();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    fingerprint: string;
    selection: string;
    resolution: PDDeploymentResolution;
  }>();
  const [failure, setFailure] = useState<string>();
  const [detailsPreview, setDetailsPreview] =
    useState<PDDeploymentResolution>();
  const [dismissedPreview, setDismissedPreview] =
    useState<PDDeploymentResolution>();
  const [proposal, setProposal] = useState<{
    fingerprint: string;
    intent: DisaggregationSpec;
    before?: PDResolvedPlan | null;
    resolution: PDDeploymentResolution;
  }>();

  useEffect(() => {
    const controller = new AbortController();
    const loadCatalog = async () => {
      try {
        const catalog = await queryPDRecipes(undefined, controller.signal);
        if (!controller.signal.aborted && Array.isArray(catalog?.items)) {
          setRecipes(catalog);
          onRecipesChange?.(catalog.items);
          setAvailable(true);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setAvailable(!endpointUnavailable(error));
        }
      }
    };
    void loadCatalog();
    return () => {
      controller.abort();
      requestRef.current?.controller.abort();
      onPlanChange(undefined);
      onRecipesChange?.(undefined);
      onRouterFamiliesChange(undefined);
    };
  }, [onPlanChange, onRecipesChange, onRouterFamiliesChange]);

  useEffect(() => {
    onRouterFamiliesChange(
      recipes && [
        ...new Set(
          recipes.items
            .filter(
              (recipe) =>
                recipe.mode === intent?.mode &&
                recipe.topology === (intent?.topology ?? 'pd')
            )
            .map((recipe) => recipe.router)
        )
      ]
    );
  }, [intent?.mode, intent?.topology, onRouterFamiliesChange, recipes]);

  const currentPreview =
    result?.fingerprint === fingerprint ? result.resolution : undefined;
  const conflictsWithOpenedRevision = (resolution?: PDDeploymentResolution) =>
    expectedSavedRevision !== undefined &&
    !!resolution?.commit_context &&
    resolution.commit_context.expected_saved_revision !== expectedSavedRevision;
  const savedRevisionConflict = conflictsWithOpenedRevision(currentPreview);
  const currentProposal =
    proposal?.fingerprint === fingerprint ? proposal : undefined;
  const rolePlan =
    result?.selection === selection ? result.resolution.plan : undefined;
  useEffect(
    () => onPlanChange(rolePlan ?? undefined),
    [rolePlan, onPlanChange]
  );

  const preview = (next?: DisaggregationSpec, fresh = false) => {
    const selected = buildDraft();
    const requested = pdDraftFingerprint(selected);
    const active = requestRef.current;
    if (
      !next &&
      !fresh &&
      active?.fingerprint === requested &&
      active.pending
    ) {
      return active.pending;
    }
    active?.controller.abort();
    const request = new AbortController();
    setBusy(!!next);
    setFailure(undefined);
    setProposal(undefined);

    const run = async (): Promise<PDDeploymentResolution | undefined> => {
      try {
        const [before, after] = await Promise.all([
          next && result?.fingerprint === requested
            ? result.resolution
            : resolvePDDeployment(selected, request.signal),
          next
            ? resolvePDDeployment(
                {
                  ...selected,
                  deployment: { ...selected.deployment, disaggregation: next }
                },
                request.signal
              )
            : undefined
        ]);
        if (
          request.signal.aborted ||
          pdDraftFingerprint(buildDraft()) !== requested
        )
          return undefined;
        setAvailable(true);
        if (next && after) {
          const beforePlan = before.plan;
          const afterPlan = after.plan;
          const afterCommittable = Boolean(
            afterPlan &&
              (after.can_commit === true ||
                (after.status === 'satisfied' && after.can_commit !== false) ||
                commitFromPDPreview(after))
          );
          const beforeConductor = Boolean(
            beforePlan?.roles['kv-conductor'] || beforePlan?.roles.kv_conductor
          );
          const afterConductor = Boolean(
            afterPlan?.roles['kv-conductor'] || afterPlan?.roles.kv_conductor
          );
          const hasComponentChange = Boolean(
            afterPlan &&
              (beforePlan?.router !== afterPlan.router ||
                describeRouter(beforePlan) !== describeRouter(afterPlan) ||
                beforeConductor !== afterConductor)
          );
          if (afterCommittable && !hasComponentChange) {
            setIntent(next);
            const updatedDraft = {
              ...selected,
              deployment: { ...selected.deployment, disaggregation: next }
            };
            setResult({
              fingerprint: pdDraftFingerprint(updatedDraft),
              selection: roleSelection(updatedDraft),
              resolution: after
            });
            return after;
          }
          setResult({
            fingerprint: requested,
            selection: roleSelection(selected),
            resolution: before
          });
          setProposal({
            fingerprint: requested,
            intent: next,
            before: beforePlan,
            resolution: after
          });
          return before;
        }
        setResult({
          fingerprint: requested,
          selection: roleSelection(selected),
          resolution: before
        });
        return before;
      } catch (error) {
        if (request.signal.aborted) return undefined;
        if (endpointUnavailable(error)) setAvailable(false);
        else setFailure(requested);
        return undefined;
      } finally {
        if (requestRef.current?.controller === request) {
          requestRef.current = undefined;
          setBusy(false);
        }
      }
    };
    const pending = Promise.resolve().then(run);
    requestRef.current = {
      fingerprint: requested,
      controller: request,
      pending: next ? undefined : pending
    };
    return pending;
  };
  const previewRef = useRef(preview);
  useEffect(() => {
    previewRef.current = preview;
  });

  const canPreview = hasPreviewInputs(draft);
  if (
    deferInitialPreview &&
    canPreview &&
    initialRecipeKeyRef.current === undefined
  ) {
    initialRecipeKeyRef.current = recipeKey;
  }
  const deferredUntilRecipeChange =
    deferInitialPreview &&
    initialRecipeKeyRef.current !== undefined &&
    recipeKey === initialRecipeKeyRef.current &&
    result === undefined;
  const currentFailure = failure === fingerprint;
  const resolvedFingerprint = result?.fingerprint;
  useEffect(() => {
    const active = requestRef.current;
    if (active && active.fingerprint !== fingerprint) {
      active.controller.abort();
      requestRef.current = undefined;
      setBusy(false);
    }
    if (
      !canPreview ||
      available !== true ||
      deferredUntilRecipeChange ||
      resolvedFingerprint === fingerprint
    ) {
      return;
    }
    // The normalized draft changes for both typed inputs and programmatic
    // updates such as switching cluster, transport or role definitions.
    const timer = setTimeout(() => {
      if (!requestRef.current) void previewRef.current();
    }, previewDelay);
    return () => clearTimeout(timer);
  }, [
    available,
    canPreview,
    deferredUntilRecipeChange,
    fingerprint,
    resolvedFingerprint
  ]);

  useImperativeHandle(saveReviewRef, () => ({
    attempted: available === true && canPreview,
    reviewForSave: async () => {
      if (!reviewAnchor.current || available === false)
        return { handled: false };
      if (busy || currentProposal) return { handled: true };

      const requested = pdDraftFingerprint(buildDraft());
      const cached =
        result?.fingerprint === requested ? result.resolution : undefined;
      const resolution =
        expectedSavedRevision === undefined &&
        cached &&
        !pdPreviewTokenExpired(commitFromPDPreview(cached))
          ? cached
          : await preview(undefined, expectedSavedRevision !== undefined);
      if (pdDraftFingerprint(buildDraft()) !== requested) {
        return { handled: true };
      }
      const commit = commitFromPDPreview(resolution);
      const focusReview = () => {
        setDismissedPreview(undefined);
        const anchor = evaluationAnchor.current ?? reviewAnchor.current;
        anchor?.scrollIntoView?.({ block: 'start' });
        anchor?.focus({ preventScroll: true });
      };
      if (conflictsWithOpenedRevision(resolution)) {
        focusReview();
        return { handled: true };
      }
      if (commit) {
        const newAdvisory = resolution?.reasons.find(
          (reason) =>
            ((resolution.status === 'mismatch' &&
              !isLowNoisePDMetadata(reason)) ||
              isInlinePDAdvisory(reason)) &&
            !cached?.reasons.some(
              ({ code, message, role }) =>
                code === reason.code &&
                message === reason.message &&
                role === reason.role
            )
        );
        const advisoryKey = newAdvisory
          ? getPDAdvisoryMessageKey(newAdvisory.code)
          : undefined;
        const warning = advisoryKey ? label(advisoryKey) : newAdvisory?.message;
        return { handled: true, commit, ...(warning ? { warning } : {}) };
      }
      focusReview();
      if (resolution?.status === 'needs_confirmation') {
        setDetailsPreview(resolution);
      }
      return {
        handled: true,
        legacyAllowed: !!resolution
      };
    }
  }));

  const setIntent = (next: DisaggregationSpec) =>
    form.setFieldValue('disaggregation', next);
  const setTopology = (topology: PDTopology) => {
    if (!intent || topology === (intent.topology ?? 'pd')) return;
    const roles: RoleFormItem[] = form.getFieldValue('roles') || [];
    const nextRoles = rolesForTopology(roles, topology);
    const targetRevisions =
      recipes?.items
        .filter(
          (recipe) =>
            recipe.mode === intent.mode && recipe.topology === topology
        )
        .flatMap((recipe) =>
          (recipe.revisions ?? []).filter(
            ({ status, auto_select }) =>
              status === 'active' && auto_select !== false
          )
        ) ?? [];
    const nextFeatures = (intent.features || []).filter((feature) => {
      if (topology === 'epd' && feature === kvEvents) {
        return targetRevisions.some(
          ({ features: supported }) => supported != null && feature in supported
        );
      }
      if (!targetRevisions.length) return true;
      return targetRevisions.some(
        ({ features: supported }) => supported == null || feature in supported
      );
    });
    const nextIntent: DisaggregationSpec = {
      ...intent,
      topology,
      recipe_revision: null,
      ...(intent.features?.length ? { features: nextFeatures } : {})
    };
    form.setFieldValue('roles', nextRoles);
    setIntent(nextIntent);
    onTopologyChange?.(topology);
  };
  const features = intent?.features || [];
  const toggleFeature = (enabled: boolean) => {
    if (!intent) return;
    if (!enabled)
      setIntent({
        ...intent,
        features: features.filter((feature) => feature !== kvEvents)
      });
    else
      void preview({
        ...intent,
        features: [...new Set([...features, kvEvents])]
      });
  };

  const normalizedRole = (name: string) =>
    name === 'kv_conductor' ? 'kv-conductor' : name;
  const roleOrder = (name: string) => {
    const index = RoleOrder.indexOf(normalizedRole(name));
    return index < 0 ? RoleOrder.length : index;
  };
  const roleLabel = (name: string) => {
    const id = RoleLabelMap[normalizedRole(name) as keyof typeof RoleLabelMap];
    return id ? intl.formatMessage({ id }) : name;
  };
  const describeRouter = (plan?: PDResolvedPlan | null) =>
    routerVersion(
      plan,
      intl.formatMessage({ id: 'models.form.pd.runnerImage' }),
      label('standaloneImage')
    );
  const describeConductor = (plan?: PDResolvedPlan | null) =>
    plan
      ? label(
          plan.roles['kv-conductor'] || plan.roles.kv_conductor
            ? 'conductorIncluded'
            : 'conductorAbsent'
        )
      : intl.formatMessage({ id: 'common.action.none' });
  const proposalResolution = currentProposal?.resolution;
  const proposalPlan =
    proposalResolution?.can_commit === true ||
    (proposalResolution?.status === 'satisfied' &&
      proposalResolution.can_commit !== false) ||
    commitFromPDPreview(proposalResolution)
      ? proposalResolution?.plan
      : undefined;
  const proposalExplanation = (() => {
    const targetPlan = currentProposal?.resolution.plan;
    if (!targetPlan || !proposalPlan) return undefined;
    const beforePlan = currentProposal.before;
    const beforeRouterName =
      beforePlan?.router || beforePlan?.roles?.router?.backend;
    const afterRouterName =
      targetPlan.router || targetPlan.roles?.router?.backend;
    const routerChanged = Boolean(
      beforeRouterName &&
      afterRouterName &&
      beforeRouterName !== afterRouterName
    );
    const routerVersionChanged =
      !routerChanged &&
      describeRouter(beforePlan) !== describeRouter(targetPlan);
    const conductorAdded =
      !(
        beforePlan?.roles?.['kv-conductor'] || beforePlan?.roles?.kv_conductor
      ) &&
      Boolean(
        targetPlan.roles?.['kv-conductor'] || targetPlan.roles?.kv_conductor
      );
    if (routerChanged && beforeRouterName && afterRouterName) {
      return intl.formatMessage(
        {
          id: conductorAdded
            ? 'models.form.pd.preview.kvEventsProposalRouterAndConductor'
            : 'models.form.pd.preview.kvEventsProposalRouterSwitch'
        },
        {
          fromRouter: backendDisplayName(beforeRouterName, 'router'),
          toRouter: backendDisplayName(afterRouterName, 'router')
        }
      );
    }
    if (conductorAdded) {
      return label('kvEventsProposalConductorOnly');
    }
    if (routerVersionChanged) {
      return label('kvEventsProposalRouterVersion');
    }
    return undefined;
  })();
  const rawProposalReasons =
    proposalResolution &&
    (proposalResolution.status === 'satisfied' ||
      proposalResolution.reasons.length)
      ? proposalResolution.reasons
      : (proposalResolution?.candidates[0]?.reasons ?? []);
  const proposalChecks = groupReasons(
    rawProposalReasons
      .filter(
        (reason) => !isLowNoisePDMetadata(reason) && Boolean(reason.message)
      )
      .map((reason) => {
        if (
          reason.code === 'feature_unavailable' &&
          reason.setting === 'features' &&
          reason.message.includes(kvEvents)
        ) {
          return {
            ...reason,
            role: null,
            setting: '',
            message: label('kvEventsRecipeUnavailable')
          };
        }
        if (
          reason.code === 'feature_capability_unavailable' &&
          reason.role === 'prefill' &&
          reason.setting === kvEvents
        ) {
          return {
            ...reason,
            role: null,
            setting: '',
            message: label('kvEventsPrefillRequired')
          };
        }
        const messageKey = getPDAdvisoryMessageKey(reason.code);
        if (messageKey) {
          return {
            ...reason,
            message: label(messageKey)
          };
        }
        return reason;
      })
  );

  const noEPDRecipe =
    recipes &&
    !recipes.items.some(
      (recipe) => recipe.mode === intent?.mode && recipe.topology === 'epd'
    );
  const modeTopologyRecipes =
    recipes?.items.filter(
      (recipe) =>
        recipe.mode === intent?.mode &&
        recipe.topology === (intent?.topology ?? 'pd')
    ) ?? [];
  const routerBackend = draft.deployment.roles?.find(
    (role) => role.name === 'router'
  )?.backend;
  const routerMatchedRecipes =
    routerBackend && routerBackend !== 'Custom'
      ? modeTopologyRecipes.filter((recipe) =>
          routerBackend === 'SGLang Router'
            ? recipe.router === 'sgl-router' ||
              recipe.router === 'SGLang Model Gateway'
            : recipe.router === routerBackend
        )
      : [];
  const scopedRecipes =
    routerMatchedRecipes.length > 0
      ? routerMatchedRecipes
      : modeTopologyRecipes;
  const recipeRevisions = scopedRecipes.flatMap((recipe) =>
    (recipe.revisions ?? [])
      .filter(({ status }) => status !== 'archived')
      .map((revision) => ({ ...revision, router: recipe.router }))
  );
  const eligibleRevisions = recipeRevisions.filter((revision) =>
    intent?.recipe_revision == null
      ? revision.status === 'active' && revision.auto_select !== false
      : revision.revision === intent.recipe_revision
  );
  const kvEventsUnavailable =
    intent?.mode === 'custom' ||
    (eligibleRevisions.length > 0 &&
      eligibleRevisions.every(
        ({ features }) => features != null && !(kvEvents in features)
      ));
  const featureSource =
    currentPreview ??
    (result?.selection === selection ? result.resolution : undefined);
  const kvEventsSupportedByPreview =
    featureSource?.available_features != null
      ? featureSource.available_features.includes(kvEvents)
      : true;

  if (!intent?.mode) return null;
  const advancedIntent = requiresPDBinding(draft.deployment);
  if (available === false && !advancedIntent) return null;
  const topologyHint =
    intent.topology === 'epd'
      ? 'epdRequirements'
      : noEPDRecipe
        ? 'epdUnavailable'
        : undefined;
  const showChecking =
    available === true &&
    canPreview &&
    !deferredUntilRecipeChange &&
    !currentPreview &&
    !currentFailure;
  const showLegacy = available === false;
  const showPreviewCard =
    Boolean(currentPreview) && dismissedPreview !== currentPreview;
  const hasEvaluation = Boolean(
    savedRevisionConflict ||
    showChecking ||
    showLegacy ||
    currentFailure ||
    showPreviewCard
  );
  const evaluationBody = hasEvaluation ? (
    <>
      {savedRevisionConflict && (
        <Alert type="warning" showIcon title={label('savedRevisionChanged')} />
      )}
      {showChecking && (
        <Flex
          gap="small"
          align="center"
          role="status"
          style={{
            border: '1px solid var(--ant-color-border)',
            borderRadius: 'var(--ant-border-radius-lg)',
            background: 'var(--ant-color-bg-container)',
            padding: '8px 12px'
          }}
        >
          <Typography.Text strong>{label('title')}</Typography.Text>
          <Typography.Text type="secondary">
            {label('checking')}
          </Typography.Text>
        </Flex>
      )}
      {showLegacy && (
        <Typography.Text type="secondary">{label('legacy')}</Typography.Text>
      )}
      {currentFailure && (
        <Alert
          type="warning"
          title={label('failed')}
          action={
            <Button size="small" onClick={() => void preview()}>
              {intl.formatMessage({ id: 'common.button.retry' })}
            </Button>
          }
        />
      )}
      {showPreviewCard && currentPreview && (
        <PDPreviewResult
          key={fingerprint}
          resolution={currentPreview}
          detailsOpen={detailsPreview === currentPreview}
          onDetailsOpenChange={(open) =>
            setDetailsPreview(open ? currentPreview : undefined)
          }
          onClose={() => {
            setDetailsPreview(undefined);
            setDismissedPreview(currentPreview);
          }}
        />
      )}
    </>
  ) : null;

  const evaluationNode =
    !evaluationBody ||
    evaluationContainer === null ? null : evaluationContainer ? (
      createPortal(
        <Flex
          ref={evaluationAnchor}
          tabIndex={-1}
          vertical
          gap="small"
          style={{ paddingInline: 24, paddingBlock: '8px 0' }}
        >
          {evaluationBody}
        </Flex>,
        evaluationContainer
      )
    ) : (
      <Flex ref={evaluationAnchor} tabIndex={-1} vertical gap="small">
        {evaluationBody}
      </Flex>
    );

  const showKvEvents =
    features.includes(kvEvents) ||
    (!kvEventsUnavailable && kvEventsSupportedByPreview);

  return (
    <Flex
      ref={reviewAnchor}
      tabIndex={-1}
      vertical
      gap="small"
      style={{ marginBlockEnd: 'var(--ant-margin-sm)', scrollMarginTop: 100 }}
    >
      {(available || advancedIntent) && (
        <>
          <div className={styles.choices}>
            <SealSelect
              label={label('topology')}
              aria-label={label('topology')}
              aria-describedby={topologyHint ? topologyHintId : undefined}
              options={[
                { value: 'pd', label: 'P/D' },
                {
                  value: 'epd',
                  label: 'E/P/D',
                  disabled: !!noEPDRecipe && intent.topology !== 'epd'
                }
              ]}
              value={intent.topology ?? 'pd'}
              disabled={busy}
              onChange={setTopology}
            />
            {showKvEvents && (
              <Flex
                gap="small"
                align="center"
                justify="space-between"
                className={styles.feature}
              >
                <LabelInfo
                  label={label('kvEvents')}
                  description={label('kvEventsHelp')}
                />
                <Switch
                  size="small"
                  style={{ flexShrink: 0 }}
                  checked={features.includes(kvEvents)}
                  onChange={toggleFeature}
                  disabled={busy || !canPreview}
                  aria-label={label('kvEvents')}
                />
              </Flex>
            )}
          </div>
          {topologyHint && (
            <Typography.Text
              id={topologyHintId}
              type="secondary"
              className={styles.hint}
            >
              {label(topologyHint)}
            </Typography.Text>
          )}
        </>
      )}
      {evaluationNode}
      <Modal
        title={label('kvEvents')}
        open={!!currentProposal}
        onCancel={() => setProposal(undefined)}
        onOk={() => {
          if (!currentProposal || !proposalPlan) return;
          setIntent(currentProposal.intent);
          const confirmedDraft = buildDraft();
          const confirmed: PDDeploymentDraft = {
            ...confirmedDraft,
            deployment: {
              ...confirmedDraft.deployment,
              disaggregation: currentProposal.intent
            }
          };
          setResult({
            fingerprint: pdDraftFingerprint(confirmed),
            selection: roleSelection(confirmed),
            resolution: currentProposal.resolution
          });
          setProposal(undefined);
        }}
        okButtonProps={{ disabled: !proposalPlan }}
      >
        {currentProposal && (
          <Flex vertical gap="small">
            {!proposalPlan && (
              <Typography.Text strong>
                {label(currentProposal.resolution.status)}
              </Typography.Text>
            )}
            {proposalExplanation && (
              <Typography.Text>{proposalExplanation}</Typography.Text>
            )}
            {currentProposal.resolution.plan && (
              <Flex
                vertical
                gap={4}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--ant-border-radius)',
                  border: '1px solid var(--ant-color-border-secondary)',
                  background: 'var(--ant-color-fill-quaternary)'
                }}
              >
                <Typography.Text>
                  {roleLabel('router')} ·{' '}
                  {describeRouter(currentProposal.before)} →{' '}
                  {describeRouter(currentProposal.resolution.plan)}
                </Typography.Text>
                <Typography.Text>
                  {roleLabel('kv-conductor')} ·{' '}
                  {describeConductor(currentProposal.before)} →{' '}
                  {describeConductor(currentProposal.resolution.plan)}
                </Typography.Text>
              </Flex>
            )}
            {Array.from(
              proposalChecks,
              ([key, { message, setting, roles }]) => {
                const scope = [
                  !roles.has(null) &&
                    Array.from(roles)
                      .sort((a, b) => roleOrder(a!) - roleOrder(b!))
                      .map((name) => roleLabel(name!))
                      .join(', '),
                  setting && !message.includes(setting) && setting
                ].filter(Boolean);
                return (
                  <Typography.Text key={key} type="warning">
                    {scope.length > 0
                      ? `${scope.join(' · ')} · ${message}`
                      : message}
                  </Typography.Text>
                );
              }
            )}
          </Flex>
        )}
      </Modal>
    </Flex>
  );
}

function endpointUnavailable(error: unknown) {
  const status = (error as { response?: { status?: number } } | null)?.response
    ?.status;
  return status === 404 || status === 405;
}
