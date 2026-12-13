import type { CatalogService } from "../services-catalog";
import { CORE_A } from "./core-a";
import { CORE_B } from "./core-b";
import { GROWTH } from "./growth";
import { AI } from "./ai";
import { MARKETPLACES } from "./marketplaces";
import { WEBSITES } from "./websites";
import { CONSULTING } from "./consulting";
import { CARE } from "./care";
import { EXPANSION_A } from "./expansion-a";
import { EXPANSION_B } from "./expansion-b";
import { EXPANSION_C } from "./expansion-c";

/* 150 services added to the catalogue: 50 in the original eight tracks and
   100 across six new ones. Same shape and same rule as the original file —
   no prices; every page ends in a written quote. */
export const CATALOG_MORE: CatalogService[] = [
  ...CORE_A,
  ...CORE_B,
  ...GROWTH,
  ...AI,
  ...MARKETPLACES,
  ...WEBSITES,
  ...CONSULTING,
  ...CARE,
  ...EXPANSION_A,
  ...EXPANSION_B,
  ...EXPANSION_C,
];
