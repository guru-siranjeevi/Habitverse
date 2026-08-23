import { profileApi } from "./profileApi";

export const settingsService = {
  /**
   * GET /api/settings - Retrieve user preference settings from database
   */
  getSettings: () => profileApi.getSettings(),

  /**
   * PUT /api/settings - Update preferences in database
   */
  updateSettings: (settingsData) => profileApi.updateSettings(settingsData),
};

export default settingsService;
