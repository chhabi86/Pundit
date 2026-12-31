/** Parashari hora. Odd signs are Mesha, Mithuna, and the other even indexes. */
export function horaSign(rashi: number, degree: number) {
  const oddSign = rashi % 2 === 0;
  const sunHora = oddSign ? degree < 15 : degree >= 15;
  return sunHora ? 4 : 3;
}

export function horaIsSun(rashi: number, degree: number) {
  return horaSign(rashi, degree) === 4;
}

/** Drekkana 1 stays in the sign, 2 is the 5th sign, 3 is the 9th sign. */
export function drekkanaNumber(degree: number) {
  return Math.min(3, Math.floor(degree / 10) + 1);
}

export function drekkanaSign(rashi: number, degree: number) {
  return (rashi + (drekkanaNumber(degree) - 1) * 4) % 12;
}

/** Standard navamsha. Movable signs start from themselves, fixed from the 9th, dual from the 5th. */
export function navamshaSign(rashi: number, degree: number) {
  const part = Math.min(8, Math.floor(degree / (30 / 9)));
  const start = [0, 4, 8].includes(rashi) ? 0 : [1, 5, 9].includes(rashi) ? 9 : [2, 6, 10].includes(rashi) ? 6 : 3;
  return (start + part) % 12;
}

/** Navamsha number 1–9 within the sign. Saral Jyotish uses this as नवांश, and the navamsha sign as अंश. */
export function navamshaPada(degree: number) {
  return Math.min(8, Math.floor(degree / (30 / 9))) + 1;
}
