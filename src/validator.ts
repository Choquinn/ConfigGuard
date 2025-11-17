import Ajv from "ajv";
import type { ZodType } from "zod";

export function validateWithJSONSchema(schema: any, data: any) {
    const ajv = new Ajv({ allErrors: true, strict: false });
    const validate = ajv.compile(schema);
    const ok = validate(data);
    return { ok: !!ok, errors: validate.errors || [] };
}

export function validateWithZod(schema: ZodType<any>, data: any) {
    const res = schema.safeParse(data);
    return { ok: res.success, errors: res.success ? [] : res.error.issues };
}