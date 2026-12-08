import CodingActivity from '../models/CodingActivity.js';
import { toUtcDateString } from '../utils/streak.js';

export async function recordCodingActivity(userId, field, delta = 1) {
  const date = toUtcDateString(new Date());
  const inc = {
    [field]: delta,
    totalActions: delta,
  };

  await CodingActivity.findOneAndUpdate(
    { userId, date },
    { $inc: inc },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}
