import React from 'react';
import type { FormProps } from '@rjsf/core';
import type { FormCustomizationConfig, WidgetOverrides, TemplateOverrides } from './types';

// Context to hold the customization overrides
const FormCustomizationContext = React.createContext<FormCustomizationConfig>({
  widgetOverrides: {},
  templateOverrides: {},
});

export { FormCustomizationContext };

interface FormCustomizationProviderProps<
  T = any,
  S extends import('@rjsf/utils').StrictRJSFSchema = import('@rjsf/utils').RJSFSchema,
  F extends import('@rjsf/utils').FormContextType = any
> {
  children: React.ReactElement<FormProps>;
  widgets?: WidgetOverrides<T, S, F>;
  templates?: TemplateOverrides<T, S, F>;
}

/**
 * FormCustomizationProvider - Provides a cleaner API for customizing RJSF widgets and templates
 * without needing to use uiSchema.
 *
 * Usage:
 * ```tsx
 * <FormCustomizationProvider
 *   widgets={{
 *     SelectWidget: (props) => {
 *       // Check the field path
 *       if (props.path === 'theme') {
 *         return <MyCustomSelect {...props} />;
 *       }
 *       // Use default widget
 *       return <props.DefaultWidget {...props} />;
 *     }
 *   }}
 *   templates={{
 *     ObjectFieldTemplate: (props) => {
 *       if (props.path === 'horizontal') {
 *         return <HorizontalLayout {...props} />;
 *       }
 *       return <props.DefaultTemplate {...props} />;
 *     }
 *   }}
 * >
 *   <Form schema={schema} ... />
 * </FormCustomizationProvider>
 * ```
 */
export function FormCustomizationProvider<
  T = any,
  S extends import('@rjsf/utils').StrictRJSFSchema = import('@rjsf/utils').RJSFSchema,
  F extends import('@rjsf/utils').FormContextType = any
>({
  children,
  widgets = {},
  templates = {},
}: FormCustomizationProviderProps<T, S, F>) {
  const contextValue = React.useMemo(
    () => ({
      widgetOverrides: widgets as Record<string, any>,
      templateOverrides: templates as Record<string, any>,
    }),
    [widgets, templates]
  );

  return (
    <FormCustomizationContext.Provider value={contextValue}>
      {children}
    </FormCustomizationContext.Provider>
  );
}
