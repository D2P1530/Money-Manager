import { Test, TestingModule } from '@nestjs/testing';
import { RecurringPaymentsController } from './recurring-payments.controller';
import { RecurringPaymentsService } from './recurring-payments.service';
import { PrismaService } from '../prisma/prisma.service';

describe('RecurringPaymentsController', () => {
  let controller: RecurringPaymentsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RecurringPaymentsController],
      providers: [
        RecurringPaymentsService,
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    controller = module.get<RecurringPaymentsController>(
      RecurringPaymentsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
