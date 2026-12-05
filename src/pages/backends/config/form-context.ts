import { PageActionType } from '@/config/types';
import { createContext, useContext } from 'react';
import type { BackendKind } from './backend-kind';

interface FormContextProps {
  action: PageActionType;
  backendSource: string;
  showCustomSuffix: boolean;
  backendKind: BackendKind;
}

export const FormContext = createContext<FormContextProps | null>(
  {} as FormContextProps
);

export const useFormContext = () => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useFormContext must be used within a FormContextProvider');
  }
  return context;
};
