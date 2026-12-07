export function formatMoneyInput(value) {
  return String(value ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function readMoneyInput(input, maxDigits = Infinity) {
  const value = input.value;
  const digitsBeforeCaret = value.slice(0, input.selectionStart ?? value.length).replace(/\D/g, "").length;
  const digits = value.replace(/\D/g, "").slice(0, maxDigits);
  const formatted = formatMoneyInput(digits);

  if (formatted !== value) {
    const separators = [...formatted].reduce((positions, character, index) => {
      if (character === ",") positions.push(index);
      return positions;
    }, []);
    let caret = Math.min(digitsBeforeCaret, digits.length);
    for (const position of separators) {
      if (position < caret) caret += 1;
    }
    input.value = formatted;
    input.setSelectionRange(caret, caret);
  }

  return digits;
}
