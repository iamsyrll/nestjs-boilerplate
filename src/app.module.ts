import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module';
import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { AppClusteringService } from './app-clustering.service';

@Module({
  imports: [CommonModule, HealthModule, AuthModule],
  controllers: [],
  providers: [AppClusteringService],
})
export class AppModule {}
