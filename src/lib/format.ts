const rupees = new Intl.NumberFormat("en-IN");

/** 1299 -> "Rs 1,299" */
export function formatRs(amount: number) {
  return `Rs ${rupees.format(amount)}`;
}

/** 2 -> "2 kg", 0.3 -> "300 g" */
export function formatWeight(kg: number) {
  return kg < 1 ? `${Math.round(kg * 1000)} g` : `${Number(kg.toFixed(2))} kg`;
}

export const HEAVY_KG = 20;
export const HEAVY_DELIVERY = 199;
