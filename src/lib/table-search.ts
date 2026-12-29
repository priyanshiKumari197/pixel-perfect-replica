import { z } from "zod";

const text = z.string().optional().catch(undefined);

export const tableSearchSchema = z.object({
  q: text,
  status: text,
  type: text,
  sort: text,
  dir: text,
  view: text,
  page: z.number().optional().catch(undefined),
});
