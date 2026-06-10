import { badRequest } from "./http.js";
export class Validator {
  constructor(body = {}) {
    this.body = body;
    this.errors = {};
    this.output = {};
  }
  _fail(field, message) {
    if (!this.errors[field]) this.errors[field] = message;
  }
  string(field, {
    required = false,
    min,
    max,
    trim = true
  } = {}) {
    let value = this.body[field];
    if (value === undefined || value === null || value === "") {
      if (required) this._fail(field, "Поле обязательно для заполнения");
      this.output[field] = value ?? null;
      return this;
    }
    if (typeof value !== "string") {
      this._fail(field, "Ожидается строка");
      return this;
    }
    if (trim) value = value.trim();
    if (min !== undefined && value.length < min) {
      this._fail(field, `Минимум ${min} символов`);
    }
    if (max !== undefined && value.length > max) {
      this._fail(field, `Максимум ${max} символов`);
    }
    this.output[field] = value;
    return this;
  }
  email(field, {
    required = false
  } = {}) {
    const value = this.body[field];
    if (!value) {
      if (required) this._fail(field, "Поле обязательно для заполнения");
      return this;
    }
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (!ok) this._fail(field, "Некорректный email");else this.output[field] = value.trim().toLowerCase();
    return this;
  }
  integer(field, {
    required = false,
    positive = false
  } = {}) {
    const raw = this.body[field];
    if (raw === undefined || raw === null || raw === "") {
      if (required) this._fail(field, "Поле обязательно для заполнения");
      return this;
    }
    const n = Number(raw);
    if (!Number.isInteger(n)) {
      this._fail(field, "Ожидается целое число");
      return this;
    }
    if (positive && n <= 0) {
      this._fail(field, "Число должно быть положительным");
      return this;
    }
    this.output[field] = n;
    return this;
  }
  datetime(field, {
    required = false
  } = {}) {
    const raw = this.body[field];
    if (!raw) {
      if (required) this._fail(field, "Поле обязательно для заполнения");
      return this;
    }
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) {
      this._fail(field, "Некорректная дата/время");
      return this;
    }
    this.output[field] = d.toISOString();
    return this;
  }
  result() {
    if (Object.keys(this.errors).length > 0) {
      throw badRequest("Ошибка валидации данных", this.errors);
    }
    return this.output;
  }
}