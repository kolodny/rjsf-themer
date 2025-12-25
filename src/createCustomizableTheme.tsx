import React, { type ComponentType } from 'react';
import type { ThemeProps } from '@rjsf/core';
import type * as t from '@rjsf/utils';
import { FormCustomizationContext } from './FormCustomizationProvider';
import type {
  BaseThemeConfig,
  WidgetOverride,
  TemplateOverride,
  ObjectTemplateOverride,
} from './types';

// Convert RJSF id to dot notation path (e.g., "root_complex_type" -> "complex.type")
function idToPath(id: string): string {
  return id
    .replace(/^root_?/, '') // Remove "root" or "root_" prefix
    .replace(/_(\\d+)_/g, '[$1].') // Convert array indices: _0_ -> [0].
    .replace(/_(\\d+)$/g, '[$1]') // Convert array indices at end: _0 -> [0]
    .replace(/_/g, '.'); // Convert underscores to dots
}

/**
 * Higher-Order Component to wrap a widget with customization support
 */
function withCustomizableWidget<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
>(
  WidgetComponent: ComponentType<t.WidgetProps<T, S, F>>,
  widgetName: string
): ComponentType<t.WidgetProps<T, S, F>> {
  return function CustomizableWidget(props: t.WidgetProps<T, S, F>) {
    const { widgetOverrides } = React.useContext(FormCustomizationContext);
    const override = widgetOverrides?.[widgetName] as unknown as
      | WidgetOverride<T, S, F>
      | undefined;

    if (override) {
      const path = idToPath(props.id);
      const enhancedProps = {
        ...props,
        path,
        DefaultWidget: WidgetComponent,
      };

      const result = override(enhancedProps);
      if (result !== null) {
        return result;
      }
    }

    return <WidgetComponent {...props} />;
  };
}

/**
 * Higher-Order Component to wrap a field template with customization support
 */
function withCustomizableTemplate<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
>(
  TemplateComponent: ComponentType<t.FieldTemplateProps<T, S, F>>,
  templateName: string
): ComponentType<t.FieldTemplateProps<T, S, F>> {
  return function CustomizableTemplate(props: t.FieldTemplateProps<T, S, F>) {
    const { templateOverrides } = React.useContext(FormCustomizationContext);
    const override = templateOverrides?.[templateName] as unknown as
      | TemplateOverride<T, S, F>
      | undefined;

    if (override) {
      const path = props.id ? idToPath(props.id) : '';
      const enhancedProps = {
        ...props,
        path,
        DefaultTemplate: TemplateComponent,
      };

      const result = override(enhancedProps);
      if (result !== null) {
        return result;
      }
    }

    return <TemplateComponent {...props} />;
  };
}

/**
 * Higher-Order Component to wrap an object field template with customization support
 */
function withCustomizableObjectFieldTemplate<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
>(
  TemplateComponent: ComponentType<t.ObjectFieldTemplateProps<T, S, F>>,
  templateName: string
): ComponentType<t.ObjectFieldTemplateProps<T, S, F>> {
  return function CustomizableObjectFieldTemplate(
    props: t.ObjectFieldTemplateProps<T, S, F>
  ) {
    const { templateOverrides } = React.useContext(FormCustomizationContext);
    const override = templateOverrides?.[templateName] as unknown as
      | ObjectTemplateOverride<T, S, F>
      | undefined;

    if (override) {
      // Access idSchema safely
      const idSchemaId = (props as any).idSchema?.$id || '';
      const path = idSchemaId ? idToPath(idSchemaId) : '';
      const enhancedProps = {
        ...props,
        path,
        DefaultTemplate: TemplateComponent,
      };

      const result = override(enhancedProps);
      if (result !== null) {
        return result;
      }
    }

    return <TemplateComponent {...props} />;
  };
}

/**
 * Creates a customizable theme from a base theme configuration.
 * Automatically wraps all widgets and templates with customization HOCs
 * to enable FormCustomizationProvider support.
 *
 * @example
 * ```typescript
 * const HawkinsTheme = createCustomizableTheme({
 *   widgets: {
 *     TextWidget: MyTextWidget,
 *     SelectWidget: MySelectWidget,
 *   },
 *   templates: {
 *     FieldTemplate: MyFieldTemplate,
 *     ObjectFieldTemplate: MyObjectFieldTemplate,
 *   }
 * });
 *
 * export const Form = withTheme(HawkinsTheme);
 * ```
 */
export function createCustomizableTheme<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
>(config: BaseThemeConfig<T, S, F>): ThemeProps<T, S, F> {
  const { widgets = {}, templates = {}, fields } = config;

  // Wrap all widgets with customization support
  const customizableWidgets = {};
  for (const [widgetName, WidgetComponent] of Object.entries(widgets)) {
    if (WidgetComponent) {
      (customizableWidgets as any)[widgetName] = withCustomizableWidget<T, S, F>(
        WidgetComponent as ComponentType<t.WidgetProps<T, S, F>>,
        widgetName
      );
    }
  }

  // Wrap templates with customization support
  const customizableTemplates = {};

  // Handle special case for ObjectFieldTemplate
  if (templates.ObjectFieldTemplate) {
    (customizableTemplates as any).ObjectFieldTemplate =
      withCustomizableObjectFieldTemplate<T, S, F>(
        templates.ObjectFieldTemplate as unknown as ComponentType<
          t.ObjectFieldTemplateProps<T, S, F>
        >,
        'ObjectFieldTemplate'
      );
  }

  // Handle all other field-level templates
  const fieldTemplateKeys = [
    'FieldTemplate',
    'ArrayFieldTemplate',
    'ArrayFieldItemTemplate',
    'ArrayFieldDescriptionTemplate',
    'ArrayFieldTitleTemplate',
    'ArrayFieldItemButtonsTemplate',
  ] as const;

  for (const templateName of fieldTemplateKeys) {
    const template = templates[templateName];
    if (template) {
      (customizableTemplates as any)[templateName] = withCustomizableTemplate<T, S, F>(
        template as unknown as ComponentType<t.FieldTemplateProps<T, S, F>>,
        templateName
      );
    }
  }

  // Copy over other templates that don't need field-level customization
  const otherTemplateKeys = [
    'BaseInputTemplate',
    'DescriptionFieldTemplate',
    'ErrorListTemplate',
    'FallbackFieldTemplate',
    'FieldErrorTemplate',
    'FieldHelpTemplate',
    'GridTemplate',
    'MultiSchemaFieldTemplate',
    'OptionalDataControlsTemplate',
    'TitleFieldTemplate',
    'UnsupportedFieldTemplate',
    'WrapIfAdditionalTemplate',
    'ButtonTemplates',
  ] as const;

  for (const templateName of otherTemplateKeys) {
    const template = templates[templateName];
    if (template) {
      (customizableTemplates as any)[templateName] = template as ComponentType<any>;
    }
  }

  return {
    widgets: customizableWidgets as t.RegistryWidgetsType<T, S, F>,
    templates: customizableTemplates as t.TemplatesType<T, S, F>,
    ...(fields && { fields }),
  };
}

// Export HOC functions for advanced use cases
export {
  withCustomizableWidget,
  withCustomizableTemplate,
  withCustomizableObjectFieldTemplate,
};
