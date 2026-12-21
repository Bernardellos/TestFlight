export function heightAt(x, z) {
  const d = Math.sqrt(x * x + z * z);
  const flatten = Math.min(1, Math.max(0, (d - 60) / 140));
  const h =
    10 * Math.sin(x * 0.004) * Math.cos(z * 0.0035) +
    5 * Math.sin((x + z) * 0.006) +
    3 * Math.cos(x * 0.011 - z * 0.009);
  return flatten * h;
}
