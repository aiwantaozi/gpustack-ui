import { request } from '@umijs/max';
import type {
  TokenizerPreview,
  TokenizerPreviewInput
} from '../config/tokenizer-preview';

const api = '/post-training/tokenizer-previews';

export const fetchTokenizerPreviewCapabilities = () =>
  request<{ enabled: boolean }>(`${api}/capabilities`, {
    skipErrorHandler: true
  }).then(
    (result) => result.enabled,
    () => false
  );

export const createTokenizerPreview = (
  input: TokenizerPreviewInput,
  signal: AbortSignal
) =>
  request<TokenizerPreview>(api, {
    method: 'POST',
    data: input,
    signal,
    skipErrorHandler: true
  });

export const fetchTokenizerPreview = (
  id: number | string,
  signal: AbortSignal
) =>
  request<TokenizerPreview>(`${api}/${encodeURIComponent(id)}`, {
    signal,
    skipErrorHandler: true
  });
