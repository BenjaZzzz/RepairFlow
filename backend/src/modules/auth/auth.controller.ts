import { Request, Response } from 'express';
import { authService } from './auth.service';

export const authController = {
  async login(req: Request, res: Response) {
    const data = await authService.login(req.body);
    res.json(data);
  },

  async me(req: Request, res: Response) {
    const user = (req as any).user;
    const data = await authService.me(user.id);
    res.json(data);
  },

  async updateProfile(req: Request, res: Response) {
    const user = (req as any).user;
    const data = await authService.updateProfile(user.id, req.body);
    res.json(data);
  },

  async changePassword(req: Request, res: Response) {
    const user = (req as any).user;
    const data = await authService.changePassword(user.id, req.body);
    res.json(data);
  },
};