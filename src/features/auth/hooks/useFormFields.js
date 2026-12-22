import { useCallback, useState } from "react";

// Tiny form helper: values + per-field errors + props to spread on <TextField>.
export function useFormFields(initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const setValue = useCallback((name, value) => {
    setValues((p) => ({ ...p, [name]: value }));
    setErrors((p) => (p[name] ? { ...p, [name]: "" } : p));
  }, []);

  const bind = (name) => ({
    id: name,
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => setValue(name, e.target.value),
  });

  return { values, errors, setErrors, setValue, bind };
}
