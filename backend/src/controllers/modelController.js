import mlClient from '../services/mlClient.js';

export const modelController = {
  async getMetrics(req, res) {
    try {
      const metrics = await mlClient.getModelMetrics();
      res.json({ success: true, data: metrics });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  async triggerRetrain(req, res) {
    try {
      const result = await mlClient.triggerRetrain();
      const statusCode = result.status === 'failed' ? 503 : 200;
      res.status(statusCode).json({ success: result.status !== 'failed', data: result });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  async getRetrainStatus(req, res) {
    try {
      const status = await mlClient.getRetrainStatus();
      res.json({ success: true, data: status });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  }
};
