import { faker } from '@faker-js/faker';
import fs from 'fs';

const customers = [];
faker.seed(42);

const today = new Date();
const subDays = (date, days) => new Date(date.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

const clients = [
  { id: 'client_1', name: 'Acme Software', type: 'saas', count: 1000 },
  { id: 'client_2', name: 'Nova AI Services', type: 'saas', count: 1050 },
  { id: 'client_3', name: 'Global Times Journal', type: 'media', count: 1100 }
];

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

let globalId = 1;

for (const client of clients) {
  for (let i = 0; i < client.count; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const subscriptionAgeDays = faker.number.int({ min: 10, max: 1000 });
    const isSaas = client.type === 'saas';

    // Base data structure
    let cData = {
      id: `cus_${globalId++}`,
      tenantId: client.id,
      tenantName: client.name,
      tenantType: client.type,
      name: `${firstName} ${lastName}`,
      email: faker.internet.email({ firstName, lastName }),
      lastActiveDate: subDays(today, faker.number.int({ min: 0, max: 45 })),
      subscriptionAgeDays
    };

    if (isSaas) {
      cData.plan = faker.helpers.weightedArrayElement([
        { weight: 60, value: 'Basic' }, // $49
        { weight: 30, value: 'Pro' },   // $199
        { weight: 10, value: 'Enterprise' } // $999
      ]);
      cData.monthlyPrice = cData.plan === 'Enterprise' ? 999 : cData.plan === 'Pro' ? 199 : 49;
      
      cData.activeDaysLast30 = faker.helpers.weightedArrayElement([
        { weight: 20, value: faker.number.int({ min: 0, max: 10 }) },
        { weight: 50, value: faker.number.int({ min: 11, max: 20 }) },
        { weight: 30, value: faker.number.int({ min: 21, max: 30 }) }
      ]);
      cData.supportTickets = faker.helpers.weightedArrayElement([
        { weight: 60, value: 0 }, { weight: 20, value: 1 }, { weight: 10, value: 2 }, { weight: 10, value: faker.number.int({ min: 3, max: 6 }) }
      ]);
      cData.failedPayments = faker.helpers.weightedArrayElement([
        { weight: 85, value: 0 }, { weight: 10, value: 1 }, { weight: 5, value: 2 }
      ]);
      cData.coreFeatureAdoption = faker.number.int({ min: 10, max: 100 });
      cData.onboardingPercentage = faker.helpers.weightedArrayElement([
        { weight: 70, value: 100 }, { weight: 20, value: faker.number.int({ min: 30, max: 90 }) }, { weight: 10, value: 0 }
      ]);
      cData.npsScore = faker.helpers.weightedArrayElement([
        { weight: 30, value: null }, { weight: 40, value: faker.number.int({ min: 8, max: 10 }) }, { weight: 20, value: faker.number.int({ min: 5, max: 7 }) }, { weight: 10, value: faker.number.int({ min: 1, max: 4 }) }
      ]);

      // Health Score = 40% Active + 30% Adoption + 20% Onboarding + 10% NPS
      const npsFactor = cData.npsScore ? (cData.npsScore * 10) : 70; // default to 70 if null
      cData.healthScore = Math.round(
        (cData.activeDaysLast30 / 30) * 40 +
        (cData.coreFeatureAdoption / 100) * 30 +
        (cData.onboardingPercentage / 100) * 20 +
        (npsFactor / 100) * 10
      );

      // Churn Probability is mathematically inverted Health Score (100 - Health) 
      // AND weighted heavily by negative behavioral friction (Support Tix, Failed Payments)
      let finalChurnProb = (100 - cData.healthScore);
      if (cData.failedPayments > 0) finalChurnProb += (cData.failedPayments * 20); // Each failed payment is critical
      if (cData.supportTickets > 2) finalChurnProb += 12; // High friction
      if (cData.activeDaysLast30 < 5) finalChurnProb += 10; // Drop-off
      
      cData.churnProbability = Math.round(Math.min(99, Math.max(1, finalChurnProb)));

    } else {
      // Media Client
      cData.plan = faker.helpers.weightedArrayElement([
        { weight: 50, value: 'Digital' }, // $15
        { weight: 30, value: 'Premium' }, // $30
        { weight: 20, value: 'Print+Digital' } // $50
      ]);
      cData.monthlyPrice = cData.plan === 'Print+Digital' ? 50 : cData.plan === 'Premium' ? 30 : 15;

      cData.appOpensPerDay = faker.helpers.weightedArrayElement([
        { weight: 20, value: faker.number.float({ min: 0, max: 0.5, fractionDigits: 1 }) },
        { weight: 50, value: faker.number.float({ min: 0.6, max: 2.0, fractionDigits: 1 }) },
        { weight: 30, value: faker.number.float({ min: 2.1, max: 5.0, fractionDigits: 1 }) }
      ]);
      cData.readThroughRate = faker.number.int({ min: 10, max: 95 }); // percentage
      cData.clickThroughRate = faker.number.float({ min: 0.5, max: 15.0, fractionDigits: 1 }); // percentage
      cData.notificationsOpened = faker.number.int({ min: 0, max: 30 }); // per month
      cData.paywallHits = faker.number.int({ min: 0, max: 20 });
      
      // Health Score = 30% Opens + 30% ReadThrough + 20% CTR + 20% Notifications
      cData.healthScore = Math.round(
        (Math.min(cData.appOpensPerDay, 5) / 5) * 30 +
        (cData.readThroughRate / 100) * 30 +
        (Math.min(cData.clickThroughRate, 15) / 15) * 20 +
        (Math.min(cData.notificationsOpened, 30) / 30) * 20
      );

      // Churn Probability is inverted Health Score with Paywall Frustration Limits
      let finalChurnProb = (100 - cData.healthScore);
      if (cData.appOpensPerDay < 0.5) finalChurnProb += 15;
      if (cData.paywallHits > 8) finalChurnProb += 10;
      
      cData.churnProbability = Math.round(Math.min(99, Math.max(1, finalChurnProb)));
    }

    if (cData.churnProbability > 75) cData.riskLevel = 'High';
    else if (cData.churnProbability > 45) cData.riskLevel = 'Medium';
    else cData.riskLevel = 'Low';

    customers.push(cData);
  }
}

fs.writeFileSync('src/lib/customers.json', JSON.stringify(customers, null, 2));
console.log('Successfully generated updated customers.json with Media and Logistic Regressions!');
