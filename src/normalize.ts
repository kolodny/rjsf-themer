import type { RJSFSchema, ValidatorType } from '@rjsf/utils';
import {
  retrieveSchema,
  toConstant,
  isConstant,
  getDiscriminatorFieldFromSchema,
} from '@rjsf/utils';

/** Normalizes a schema to be more rjsf friendly. */
export function normalize<T extends RJSFSchema = RJSFSchema>({
  schema,
  validator,
  rootSchema,
}: {
  schema: T;
  /** Needed to resolve $refs */
  validator?: ValidatorType;
  /** Needed to lookup refs when different than passed in schema */
  rootSchema?: RJSFSchema;
}): T {
  if (!schema || typeof schema !== 'object') {
    return schema;
  }

  const result = structuredClone(schema) as any;
  const resolvedRoot = rootSchema || result;

  const resolveIfNeeded = (s: any) =>
    validator && s.$ref ? retrieveSchema(validator, s, resolvedRoot) : s;

  const getDiscriminator = (s: any, field: string) => {
    const resolved = resolveIfNeeded(s);
    const discriminatorSchema = resolved.properties?.[field];
    return discriminatorSchema && isConstant(discriminatorSchema)
      ? toConstant(discriminatorSchema)
      : undefined;
  };

  function transform(obj: any): void {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return;

    if (isConstant(obj)) {
      obj.const = toConstant(obj);
      delete obj.enum;
    }

    (['properties', 'patternProperties', 'definitions', '$defs'] as const)
      .filter((key) => obj[key])
      .forEach((key) => Object.values(obj[key]).forEach(transform));

    for (const key of ['oneOf', 'anyOf', 'allOf'] as const) {
      const value = obj[key];
      if (!Array.isArray(value)) continue;

      value.forEach(transform);

      // Auto-generate titles from discriminator field
      const prop = getDiscriminatorFieldFromSchema(obj) || 'type';
      const every = value.every((s: any) => getDiscriminator(s, prop));

      if (every) {
        value.forEach((subSchema) => {
          if (!subSchema.title) {
            const value = getDiscriminator(subSchema, prop);
            if (typeof value === 'string') subSchema.title = String(value);
          }
        });
      }
    }

    for (const key of ['not', 'if', 'then', 'else'] as const) {
      if (obj[key]) transform(obj[key]);
    }

    if (typeof obj?.additionalProperties === 'object') {
      transform(obj.additionalProperties);
    }

    if (Array.isArray(obj?.items)) obj.items.forEach(transform);
    else transform(obj.items);

    // Special handling for dependencies (can be schemas or string arrays)
    if (obj.dependencies) {
      Object.values(obj.dependencies).forEach((dep: any) => {
        if (!Array.isArray(dep)) transform(dep);
      });
    }
  }

  transform(result);
  return result;
}
