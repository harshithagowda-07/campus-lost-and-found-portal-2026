import { describe, it, expect } from 'vitest';
import { reportLostSchema, reportFoundSchema } from '../schemas/itemSchema';
import { itemService } from '../services/itemService';
import { Item } from '../types';

describe('Item Schema & Mandatory Photo Validation', () => {
  it('validates a complete lost report with mandatory photo', () => {
    const validData = {
      title: 'Graphing Calculator FX-991',
      category: 'Chargers & Accessories',
      location: 'Computer Laboratory',
      incident_date: '2026-10-25',
      approximate_time: '14:00',
      description: 'Left on terminal table 4 with scratch on front lid.',
      image_path: 'user-123/170000000_calc.jpg',
    };
    expect(reportLostSchema.safeParse(validData).success).toBe(true);
  });

  it('rejects lost and found reports without a mandatory photo', () => {
    const lostWithoutPhoto = {
      title: 'Graphing Calculator FX-991',
      category: 'Chargers & Accessories',
      location: 'Computer Laboratory',
      incident_date: '2026-10-25',
      description: 'Left on terminal table 4 with scratch on front lid.',
      image_path: '',
    };
    const lostResult = reportLostSchema.safeParse(lostWithoutPhoto);
    expect(lostResult.success).toBe(false);
    if (!lostResult.success) {
      expect(lostResult.error.issues[0].message).toMatch(/photo is mandatory/i);
    }

    const foundWithoutPhoto = {
      title: 'Leather Wallet',
      category: 'Wallets & Purses',
      location: 'Cafeteria',
      incident_date: '2026-10-26',
      description: 'Black bi-fold wallet found on lunch table.',
      image_path: '',
    };
    const foundResult = reportFoundSchema.safeParse(foundWithoutPhoto);
    expect(foundResult.success).toBe(false);
    if (!foundResult.success) {
      expect(foundResult.error.issues[0].message).toMatch(/photo is mandatory/i);
    }
  });

  it('rejects an item name that is too short', () => {
    const invalidData = {
      title: 'ab',
      category: 'Water Bottles',
      location: 'Central Library',
      incident_date: '2026-10-25',
      description: 'Blue steel bottle left on desk.',
      image_path: 'user-123/bottle.png',
    };
    const result = reportLostSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('at least 3 characters');
    }
  });

  it('rejects a future incident date', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    const dateStr = futureDate.toISOString().split('T')[0];

    const invalidData = {
      title: 'Canvas Backpack',
      category: 'Bags & Backpacks',
      location: 'Playground',
      incident_date: dateStr,
      description: 'Forgot near the soccer benches.',
      image_path: 'user-123/pack.jpg',
    };
    expect(reportLostSchema.safeParse(invalidData).success).toBe(false);
  });
});

describe('Admin Lost & Found Comparison Matching', () => {
  it('ranks opposite-type items with matching category, location, and keywords', () => {
    const lostItem: Item = {
      id: 'lost-1',
      reporter_id: 'u-1',
      report_type: 'lost',
      title: 'Blue Calculus Notebook',
      category: 'Books & Notebooks',
      description: 'Blue spiral notebook with handwritten calculus notes.',
      location: 'Central Library',
      incident_date: '2026-10-24',
      image_path: 'u-1/notebook.jpg',
      status: 'pending',
      visibility: 'restricted',
      created_at: '2026-10-24T12:00:00Z',
      updated_at: '2026-10-24T12:00:00Z',
    };

    const pool: Item[] = [
      {
        ...lostItem,
        id: 'found-1',
        reporter_id: 'u-2',
        report_type: 'found',
        title: 'Spiral Calculus Notebook',
        description: 'Found blue notebook on 2nd floor study desk.',
        image_path: 'u-2/found-notebook.jpg',
      },
      {
        ...lostItem,
        id: 'found-2',
        reporter_id: 'u-3',
        report_type: 'found',
        title: 'Silver Keyring',
        category: 'Keys & Keychains',
        location: 'Parking Area',
        description: 'Set of 3 silver keys.',
        image_path: 'u-3/keys.jpg',
      },
    ];

    const matches = itemService.getPossibleMatches(lostItem, pool);
    expect(matches.length).toBe(1);
    expect(matches[0].id).toBe('found-1');
  });
});
