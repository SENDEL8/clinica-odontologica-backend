import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Usuario autenticado tipado (después de JwtStrategy).
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<{ user?: Express.User }>();
    return request.user;
  },
);
