#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

// Configuration for different test runs
const testConfigs = {
  all: {
    description: 'Run all platform flows (Morningmate, Greenmate, Yachts, Fuel Supplier)',
    command: 'npx playwright test unified-flow-test.spec.js --project=chromium'
  },
  morningmate: {
    description: 'Run Morningmate flow only',
    command: 'npx playwright test unified-flow-test.spec.js --grep "Morningmate" --project=chromium'
  },
  greenmate: {
    description: 'Run Greenmate flow only', 
    command: 'npx playwright test unified-flow-test.spec.js --grep "Greenmate" --project=chromium'
  },
  yachts: {
    description: 'Run Yachts flow only',
    command: 'npx playwright test unified-flow-test.spec.js --grep "Yachts" --project=chromium'
  },
  fuel_supplier: {
    description: 'Run Fuel Supplier flow only',
    command: 'npx playwright test unified-flow-test.spec.js --grep "Fuel Supplier" --project=chromium'
  },
  login_only: {
    description: 'Run login tests for all platforms',
    command: 'npx playwright test unified-flow-test.spec.js --grep "Login only" --project=chromium'
  },
  signup_only: {
    description: 'Run signup tests for all platforms',
    command: 'npx playwright test unified-flow-test.spec.js --grep "Signup only" --project=chromium'
  },
  forgot_password: {
    description: 'Run forgot password tests for all platforms',
    command: 'npx playwright test unified-flow-test.spec.js --grep "Forgot password only" --project=chromium'
  },
  cross_platform: {
    description: 'Run cross-platform navigation tests',
    command: 'npx playwright test unified-flow-test.spec.js --grep "Cross-platform" --project=chromium'
  }
};

function showHelp() {
  console.log('\n🚀 Unified Platform Testing Runner\n');
  console.log('Usage: node run-unified-tests.js [option]\n');
  console.log('Available options:');
  
  Object.entries(testConfigs).forEach(([key, config]) => {
    console.log(`  ${key.padEnd(15)} - ${config.description}`);
  });
  
  console.log('\nExamples:');
  console.log('  node run-unified-tests.js all            # Run all tests');
  console.log('  node run-unified-tests.js morningmate    # Test Morningmate only');
  console.log('  node run-unified-tests.js yachts         # Test Yachts signup/login only');
  console.log('  node run-unified-tests.js login_only     # Test login for all platforms');
  console.log('\nAdditional Playwright options:');
  console.log('  --headed                                 # Run in headed mode (visible browser)');
  console.log('  --debug                                  # Run in debug mode');
  console.log('  --project=chromium                       # Run on specific browser');
  console.log('\n');
}

function runTest(config, additionalArgs = []) {
  console.log(`\n🧪 ${config.description}`);
  console.log(`📝 Command: ${config.command}\n`);
  
  const args = config.command.split(' ').slice(1).concat(additionalArgs);
  
  const child = spawn('npx', args, {
    stdio: 'inherit',
    shell: true,
    cwd: process.cwd()
  });
  
  child.on('close', (code) => {
    if (code === 0) {
      console.log('\n✅ Tests completed successfully!');
    } else {
      console.log(`\n❌ Tests failed with exit code ${code}`);
    }
  });
  
  child.on('error', (error) => {
    console.error('\n❌ Error running tests:', error.message);
  });
}

// Main execution
const args = process.argv.slice(2);
const option = args[0];
const additionalArgs = args.slice(1);

if (!option || option === 'help' || option === '-h' || option === '--help') {
  showHelp();
  process.exit(0);
}

if (testConfigs[option]) {
  runTest(testConfigs[option], additionalArgs);
} else {
  console.error(`\n❌ Unknown option: ${option}`);
  console.log('\nUse "node run-unified-tests.js help" to see available options.\n');
  process.exit(1);
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n⏹️  Tests interrupted by user');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n⏹️  Tests terminated');
  process.exit(0);
});