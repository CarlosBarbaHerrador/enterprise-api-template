import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../types/index.js";
import * as usersService from "../services/users.service.js";

export async function listUsers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { page, limit, role, search, isActive } = req.query as Record<string, string | undefined>;

    const result = await usersService.listUsers({
      page: parseInt(page || "1", 10),
      limit: parseInt(limit || "20", 10),
      role,
      search,
      isActive: isActive !== undefined ? isActive === "true" : undefined,
    });

    res.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getUserById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const user = await usersService.getUserById(req.params.id);

    res.json({
      success: true,
      data: user,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const user = await usersService.updateUser(req.params.id, req.body);

    res.json({
      success: true,
      data: user,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await usersService.deleteUser(req.params.id);

    res.json({
      success: true,
      message: "User deleted successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}
