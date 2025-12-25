import type { ComponentType } from 'react';
import type * as t from '@rjsf/utils';

// Standard widget names - all use the same WidgetProps type
// prettier-ignore
export type StandardWidgetNames = 'TextWidget' | 'CheckboxWidget' | 'CheckboxesWidget' | 'RadioWidget' | 'SelectWidget' | 'TextareaWidget' | 'DateWidget' | 'DateTimeWidget' | 'EmailWidget' | 'URLWidget' | 'PasswordWidget' | 'ColorWidget' | 'FileWidget' | 'RangeWidget' | 'UpDownWidget' | 'HiddenWidget';

export type WidgetPropsMap = Record<StandardWidgetNames, t.WidgetProps>;

// Template props types for easier reference
export type TemplatePropsMap = {
  ArrayFieldTemplate: t.ArrayFieldTemplateProps;
  ArrayFieldDescriptionTemplate: t.ArrayFieldDescriptionProps;
  ArrayFieldItemTemplate: t.ArrayFieldItemTemplateProps;
  ArrayFieldItemButtonsTemplate: t.ArrayFieldItemButtonsTemplateProps;
  ArrayFieldTitleTemplate: t.ArrayFieldTitleProps;
  BaseInputTemplate: t.BaseInputTemplateProps;
  DescriptionFieldTemplate: t.DescriptionFieldProps;
  ErrorListTemplate: t.ErrorListProps;
  FallbackFieldTemplate: t.FallbackFieldTemplateProps;
  FieldErrorTemplate: t.FieldErrorProps;
  FieldHelpTemplate: t.FieldHelpProps;
  FieldTemplate: t.FieldTemplateProps;
  GridTemplate: t.GridTemplateProps;
  MultiSchemaFieldTemplate: t.MultiSchemaFieldTemplateProps;
  ObjectFieldTemplate: t.ObjectFieldTemplateProps;
  OptionalDataControlsTemplate: t.OptionalDataControlsTemplateProps;
  TitleFieldTemplate: t.TitleFieldProps;
  UnsupportedFieldTemplate: t.UnsupportedFieldProps;
  WrapIfAdditionalTemplate: t.WrapIfAdditionalTemplateProps;
  ButtonTemplates: {
    AddButton: t.IconButtonProps;
    CopyButton: t.IconButtonProps;
    MoveDownButton: t.IconButtonProps;
    MoveUpButton: t.IconButtonProps;
    RemoveButton: t.IconButtonProps;
    SubmitButton: t.SubmitButtonProps;
  };
};

// Convert props types to component types
export type Templates<F extends t.FormContextType = any> = {
  [K in keyof TemplatePropsMap]: K extends 'ButtonTemplates'
    ? {
        [BK in keyof TemplatePropsMap[K]]: ComponentType<
          TemplatePropsMap[K][BK] & { formContext?: F }
        >;
      }
    : ComponentType<TemplatePropsMap[K] & { formContext?: F }>;
};

// Widget types
export type Widgets<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = t.RegistryWidgetsType<T, S, F>;

// Base theme configuration (what users provide)
export type BaseThemeConfig<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = {
  widgets?: Partial<Widgets<T, S, F>>;
  templates?: Partial<Templates<F>>;
  fields?: t.RegistryFieldsType<T, S, F>;
};

// Enhanced widget/template props with path and default component
export type EnhancedWidgetProps<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = t.WidgetProps<T, S, F> & {
  path: string;
  DefaultWidget: ComponentType<t.WidgetProps<T, S, F>>;
};

// Generic enhanced template props - used as fallback
export type EnhancedTemplateProps<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = t.FieldTemplateProps<T, S, F> & {
  path: string;
  DefaultTemplate: ComponentType<t.FieldTemplateProps<T, S, F>>;
};

// Specific enhanced props for each template type
export type EnhancedObjectTemplateProps<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = t.ObjectFieldTemplateProps<T, S, F> & {
  path: string;
  DefaultTemplate: ComponentType<t.ObjectFieldTemplateProps<T, S, F>>;
};

export type EnhancedArrayFieldTemplateProps<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = t.ArrayFieldTemplateProps<T, S, F> & {
  path: string;
  DefaultTemplate: ComponentType<t.ArrayFieldTemplateProps<T, S, F>>;
};

export type EnhancedMultiSchemaTemplateProps<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = t.MultiSchemaFieldTemplateProps<T, S, F> & {
  path: string;
  DefaultTemplate: ComponentType<t.MultiSchemaFieldTemplateProps<T, S, F>>;
};

// Widget/template override functions
export type WidgetOverride<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = (props: EnhancedWidgetProps<T, S, F>) => React.ReactElement | null;

export type TemplateOverride<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = (props: EnhancedTemplateProps<T, S, F>) => React.ReactElement | null;

export type ObjectTemplateOverride<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = (props: EnhancedObjectTemplateProps<T, S, F>) => React.ReactElement | null;

// Widget overrides - derived from WidgetPropsMap
export type WidgetOverrides<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = {
  [K in keyof WidgetPropsMap]?: (
    props: EnhancedWidgetProps<T, S, F>
  ) => React.ReactElement | null;
} & {
  [k: string]: (
    props: EnhancedWidgetProps<T, S, F>
  ) => React.ReactElement | null;
};

// Template overrides - derived from TemplatePropsMap with specific types for each template
export type TemplateOverrides<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = {
  [K in keyof TemplatePropsMap]?: K extends 'MultiSchemaFieldTemplate'
    ? (
        props: EnhancedMultiSchemaTemplateProps<T, S, F>
      ) => React.ReactElement | null
    : K extends 'ObjectFieldTemplate'
    ? (props: EnhancedObjectTemplateProps<T, S, F>) => React.ReactElement | null
    : K extends 'ArrayFieldTemplate'
    ? (
        props: EnhancedArrayFieldTemplateProps<T, S, F>
      ) => React.ReactElement | null
    : K extends 'ButtonTemplates'
    ? never
    : (props: EnhancedTemplateProps<T, S, F>) => React.ReactElement | null;
} & {
  [k: string]: ((props: any) => React.ReactElement | null) | undefined;
};

// FormCustomizationProvider context value
export type FormCustomizationConfig<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = {
  widgetOverrides: Record<string, WidgetOverride<T, S, F>>;
  templateOverrides: Record<
    string,
    TemplateOverride<T, S, F> | ObjectTemplateOverride<T, S, F>
  >;
};

// Generic helper to extract props from override functions
type ExtractPropsFromOverrides<Overrides> = {
  [K in keyof Overrides]-?: NonNullable<Overrides[K]> extends (
    props: infer P
  ) => any
    ? P
    : never;
};

// Extract props types for template and widget components
export type TemplateComponentProps<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = ExtractPropsFromOverrides<TemplateOverrides<T, S, F>>;

export type WidgetComponentProps<
  T = any,
  S extends t.StrictRJSFSchema = t.RJSFSchema,
  F extends t.FormContextType = any
> = ExtractPropsFromOverrides<WidgetOverrides<T, S, F>>;
