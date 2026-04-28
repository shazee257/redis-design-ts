export type RespValue = string | string[] | null;

export class RespParser {
  private buffer: string = '';

  append(data: string): void {
    this.buffer += data;
  }

  parse(): RespValue | null {
    if (this.buffer.length === 0) return null;
    const { value, consumed } = this.parseValue(this.buffer);
    if (consumed > 0) {
      this.buffer = this.buffer.slice(consumed);
      return value;
    }
    return null;
  }

  private parseValue(data: string): { value: RespValue; consumed: number } {
    if (data.length === 0) return { value: null, consumed: 0 };
    const type = data[0];
    if (type === '+') {
      const end = data.indexOf('\r\n');
      if (end === -1) return { value: null, consumed: 0 };
      return { value: data.slice(1, end), consumed: end + 2 };
    }
    if (type === '-') {
      const end = data.indexOf('\r\n');
      if (end === -1) return { value: null, consumed: 0 };
      return { value: data.slice(1, end), consumed: end + 2 };
    }
    if (type === ':') {
      const end = data.indexOf('\r\n');
      if (end === -1) return { value: null, consumed: 0 };
      return { value: data.slice(1, end), consumed: end + 2 };
    }
    if (type === '$') {
      const lineEnd = data.indexOf('\r\n');
      if (lineEnd === -1) return { value: null, consumed: 0 };
      const length = parseInt(data.slice(1, lineEnd), 10);
      if (length === -1) return { value: null, consumed: lineEnd + 2 };
      const start = lineEnd + 2;
      const end = start + length;
      if (data.length < end + 2) return { value: null, consumed: 0 };
      return { value: data.slice(start, end), consumed: end + 2 };
    }
    if (type === '*') {
      const lineEnd = data.indexOf('\r\n');
      if (lineEnd === -1) return { value: null, consumed: 0 };
      const count = parseInt(data.slice(1, lineEnd), 10);
      if (count === -1) return { value: null, consumed: lineEnd + 2 };
      if (count === 0) return { value: [], consumed: lineEnd + 2 };
      const arr: string[] = [];
      let pos = lineEnd + 2;
      for (let i = 0; i < count; i++) {
        const { value, consumed } = this.parseValue(data.slice(pos));
        if (value === null) return { value: null, consumed: 0 };
        if (typeof value !== 'string') return { value: null, consumed: 0 };
        arr.push(value);
        pos += consumed;
      }
      return { value: arr, consumed: pos };
    }
    return { value: null, consumed: 0 };
  }

  reset(): void {
    this.buffer = '';
  }
}

export function encode(value: string | string[] | number | null): string {
  if (value === null) return '$-1\r\n';
  if (Array.isArray(value)) {
    const parts = value.map(v => encode(v));
    return `*${value.length}\r\n${parts.join('')}`;
  }
  if (typeof value === 'number') return `:${value}\r\n`;
  return `+${value}\r\n`;
}
