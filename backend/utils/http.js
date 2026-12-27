import mongoose from 'mongoose';

export function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

export function objectId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw httpError(400, 'Identifiant invalide.');
  return id;
}

export function text(value, label, min, max) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw httpError(400, label + ' doit contenir entre ' + min + ' et ' + max + ' caractères.');
  }
  return value.trim();
}

export function integer(value, label, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw httpError(400, label + ' doit être un entier entre ' + min + ' et ' + max + '.');
  }
  return value;
}
