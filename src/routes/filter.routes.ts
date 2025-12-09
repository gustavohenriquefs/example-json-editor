import express, { Request, Response, NextFunction } from 'express';
import { FilterData } from '../filter.interface.js';

const router = express.Router();

const convertFilterJsonToODataFormat = (filters: FilterData): string => {
  const odataFilters: string[] = [];

  for (const key in filters) {
    if (!Object.prototype.hasOwnProperty.call(filters, key)) continue;

    const value = filters[key];

    if (Array.isArray(value)) {
      if (value.length === 0) continue;

      const orConditions = value
        .map(v => `${key} eq '${String(v).replace(/'/g, "''")}'`)
        .join(' or ');
      odataFilters.push(`(${orConditions})`);
    } else if (value !== undefined && value !== null) {
      odataFilters.push(`${key} eq '${String(value).replace(/'/g, "''")}'`);
    }
  }

  return odataFilters.length > 0 ? odataFilters.join(' and ') : '';
};

router.post('/filters', (req: Request, res: Response, next: NextFunction) => {
  try {
    const filters: FilterData = req.body;

    if (!filters || typeof filters !== 'object' || Array.isArray(filters)) {
      return res.status(400).json({
        error: 'Invalid request body. Expected an object with filter properties.'
      });
    }

    if (Object.keys(filters).length === 0) {
      return res.status(400).json({
        error: 'Empty filter object provided.'
      });
    }

    const odataFilterString = convertFilterJsonToODataFormat(filters);

    if (!odataFilterString) {
      return res.status(400).json({
        error: 'No valid filters provided.'
      });
    }

    res.status(200).json({
      success: true,
      odataFilter: odataFilterString
    });
  } catch (error) {
    next(error);
  }
});

export default router;
