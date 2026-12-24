import { describe, it, expect } from 'vitest';
import { validateIdentityDocument, validateEmail } from './validators';

describe('validateIdentityDocument', () => {
    it('validates DNI correctly', () => {
        expect(validateIdentityDocument('12345678Z', 'DNI').isValid).toBe(true);
        expect(validateIdentityDocument('12345678A', 'DNI').isValid).toBe(false); // Wrong letter
    });

    it('validates NIE correctly', () => {
        expect(validateIdentityDocument('X1234567L', 'NIE').isValid).toBe(true);
        expect(validateIdentityDocument('X1234567A', 'NIE').isValid).toBe(false); // Wrong letter
    });

    it('validates Passport format', () => {
        expect(validateIdentityDocument('A12345678', 'PASPORT').isValid).toBe(true);
        expect(validateIdentityDocument('ABC', 'PASPORT').isValid).toBe(false); // Too short
    });

    it('detects missing value', () => {
        expect(validateIdentityDocument('').isValid).toBe(false);
    });

    describe('auto-detection', () => {
        it('auto-detects DNI', () => {
            const result = validateIdentityDocument('12345678Z');
            expect(result.isValid).toBe(true);
            expect(result.type).toBe('DNI');
        });

        it('auto-detects NIE', () => {
            const result = validateIdentityDocument('X1234567L');
            expect(result.isValid).toBe(true);
            expect(result.type).toBe('NIE');
        });

        it('auto-detects PASPORT', () => {
            const result = validateIdentityDocument('A12345678');
            expect(result.isValid).toBe(true);
            expect(result.type).toBe('PASPORT');
        });

        it('handles invalid DNI auto-detection', () => {
            const result = validateIdentityDocument('12345678A');
            expect(result.isValid).toBe(false);
            expect(result.type).toBe('DNI');
            expect(result.message).toBe('La letra del DNI no es válida.');
        });

        it('handles invalid NIE auto-detection', () => {
            const result = validateIdentityDocument('X1234567A');
            expect(result.isValid).toBe(false);
            expect(result.type).toBe('NIE');
            expect(result.message).toBe('La letra del NIE no es válida.');
        });

        it('handles unrecognized document format', () => {
            const result = validateIdentityDocument('ABC');
            expect(result.isValid).toBe(false);
            expect(result.message).toBe('Pasaporte español inválido (9 caracteres).');
        });
    });
});

describe('validateEmail', () => {
    it('validates correct email', () => {
        expect(validateEmail('test@example.com').isValid).toBe(true);
        expect(validateEmail('user.name+tag@domain.co.uk').isValid).toBe(true);
    });

    it('rejects invalid email', () => {
        expect(validateEmail('invalid-email').isValid).toBe(false);
        expect(validateEmail('user@').isValid).toBe(false);
        expect(validateEmail('@domain.com').isValid).toBe(false);
        expect(validateEmail('user@domain').isValid).toBe(false); // Missing TLD
    });
});
