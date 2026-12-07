const input = document.getElementById('inputBox');
const buttons = document.querySelectorAll('button');

let expression = '';

function calculate(source) {
  let position = 0;

  function skipWhitespace() {
    while (/\s/.test(source[position] || '')) position += 1;
  }

  function parseExpression() {
    let value = parseTerm();
    while (true) {
      skipWhitespace();
      const operator = source[position];
      if (operator !== '+' && operator !== '-') return value;
      position += 1;
      const right = parseTerm();
      value = operator === '+' ? value + right : value - right;
    }
  }

  function parseTerm() {
    let value = parseFactor();
    while (true) {
      skipWhitespace();
      const operator = source[position];
      if (operator !== '*' && operator !== '/' && operator !== '%') return value;
      position += 1;
      const right = parseFactor();
      if ((operator === '/' || operator === '%') && right === 0) {
        throw new Error('Cannot divide by zero');
      }
      if (operator === '*') value *= right;
      if (operator === '/') value /= right;
      if (operator === '%') value %= right;
    }
  }

  function parseFactor() {
    skipWhitespace();
    if (source[position] === '+') {
      position += 1;
      return parseFactor();
    }
    if (source[position] === '-') {
      position += 1;
      return -parseFactor();
    }
    if (source[position] === '(') {
      position += 1;
      const value = parseExpression();
      skipWhitespace();
      if (source[position] !== ')') throw new Error('Missing closing parenthesis');
      position += 1;
      return value;
    }

    const match = source.slice(position).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);
    if (!match) throw new Error('Invalid expression');
    position += match[0].length;
    return Number(match[0]);
  }

  if (!source.trim()) throw new Error('Enter an expression');
  const result = parseExpression();
  skipWhitespace();
  if (position !== source.length || !Number.isFinite(result)) {
    throw new Error('Invalid expression');
  }
  return Number(result.toPrecision(12));
}

function append(value) {
  expression += value;
  input.value = expression;
}

function handleButton(value) {
  if (value === '=') {
    try {
      expression = String(calculate(expression));
      input.value = expression;
    } catch {
      input.value = 'Error';
      expression = '';
    }
  } else if (value === 'AC') {
    expression = '';
    input.value = '';
  } else if (value === 'DEL') {
    expression = expression.slice(0, -1);
    input.value = expression;
  } else {
    append(value);
  }
}

buttons.forEach((button) => {
  button.addEventListener('click', () => handleButton(button.textContent.trim()));
});

input.addEventListener('input', () => {
  expression = input.value.replace(/[^\d.+*/%()\-]/g, '');
  input.value = expression;
});

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === '=') {
    event.preventDefault();
    handleButton('=');
  } else if (event.key === 'Escape') {
    handleButton('AC');
  }
});
