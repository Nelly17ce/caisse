import ActivityLog from '../models/ActivityLog.js';

export const getLogs = async (req, res) => {
  try {
    const { action, startDate, endDate, limit = 1000 } = req.query;
    
    let query = {};
    
    if (action && action !== 'all') {
      query.action = action;
    }
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) {
        query.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.timestamp.$lte = end;
      }
    }

    const logs = await ActivityLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const clearLogs = async (req, res) => {
  try {
    await ActivityLog.deleteMany({});
    res.json({ message: 'Logs supprimés' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
