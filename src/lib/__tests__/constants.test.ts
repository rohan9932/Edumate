import { APP_NAME, DAYS_IN_WEEK, WEEK_START_DAY } from '../constants';

describe('core constants', () => {
  it('defines app identity and Sunday-to-Saturday week baseline', () => {
    expect(APP_NAME).toBe('Edumate');
    expect(WEEK_START_DAY).toBe(0);
    expect(DAYS_IN_WEEK).toBe(7);
  });
});
