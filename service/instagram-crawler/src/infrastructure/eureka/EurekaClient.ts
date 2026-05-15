import { Eureka } from 'eureka-js-client';
import { Logger } from '../logger/Logger';

const logger = new Logger('EurekaClient');

const client = new Eureka({
  instance: {
    app: 'crawler-service',
    hostName: process.env.SERVICE_HOST || 'localhost',
    ipAddr: process.env.SERVICE_IP || '127.0.0.1',
    port: {
      '$': Number.parseInt(process.env.PORT || '3000'),
      '@enabled': true,
    },
    vipAddress: 'crawler-service',
    dataCenterInfo: {
      '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
      name: 'MyOwn',
    },
    statusPageUrl: `http://localhost:${process.env.PORT || 3000}/info`,
    healthCheckUrl: `http://localhost:${process.env.PORT || 3000}/health`,
  },
  eureka: {
    host: process.env.EUREKA_HOST || 'localhost',
    port: Number.parseInt(process.env.EUREKA_PORT || '8761'),
    servicePath: '/eureka/apps/',
  },
});

export const startEureka = () => {
  client.start((error: any) => {
    if (error) {
      logger.error('Eureka registration failed', error);
    } else {
      logger.info('Crawler Service registered with Eureka successfully');
    }
  });
};

export const stopEureka = () => {
  client.stop();
};
