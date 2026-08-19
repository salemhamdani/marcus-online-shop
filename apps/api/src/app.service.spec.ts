import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getDataSourceToken } from '@nestjs/typeorm';
import { AppService } from './app.service';

describe('AppService', () => {
  let appService: AppService;
  let query: jest.Mock;

  beforeEach(async () => {
    query = jest.fn();

    const app: TestingModule = await Test.createTestingModule({
      providers: [
        AppService,
        {
          provide: getDataSourceToken(),
          useValue: { query },
        },
      ],
    }).compile();

    appService = app.get<AppService>(AppService);
  });

  describe('health', () => {
    it('should return status ok when the database responds', async () => {
      query.mockResolvedValue([{ '?column?': 1 }]);

      await expect(appService.getHealth()).resolves.toEqual({ status: 'ok' });
      expect(query).toHaveBeenCalledWith('SELECT 1');
    });

    it('should throw when the database is unavailable', async () => {
      query.mockRejectedValue(new Error('connection refused'));

      await expect(appService.getHealth()).rejects.toBeInstanceOf(ServiceUnavailableException);
    });
  });
});
