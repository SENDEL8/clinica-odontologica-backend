import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

/**
 * Formato único de error para clientes: { statusCode, message, error }.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Error interno del servidor';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const resBody = exception.getResponse();

      if (typeof resBody === 'string') {
        message = resBody;
      } else if (typeof resBody === 'object' && resBody !== null) {
        const body = resBody as Record<string, unknown>;
        const rawMsg = body.message;
        if (Array.isArray(rawMsg)) {
          message = rawMsg.map(String).join(', ');
        } else if (typeof rawMsg === 'string') {
          message = rawMsg;
        }
        if (typeof body.error === 'string') {
          error = body.error;
        }
      }

      if (error === 'Internal Server Error' && statusCode < 500) {
        error = HttpStatus[statusCode] ?? error;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    response.status(statusCode).json({
      statusCode,
      message,
      error,
    });
  }
}
