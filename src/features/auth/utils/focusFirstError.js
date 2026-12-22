export function focusFirstError(errors, order) {
  const key = order.find((k) => errors[k]);
  if (key) document.getElementById(key)?.focus();
}
