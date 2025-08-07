const { execSync } = require('child_process');
const path = require('path');

// Configuration for test execution
const config = {
  baseURL: 'https://sean.dealopia.com',
  timeout: 30000,
  retries: 1,
  workers: 1, // Run sequentially to avoid conflicts
  reporter: 'html' // Generate HTML report
};

// Test execution script
async function runComprehensiveTests() {
  console.log('🚀 Starting Comprehensive Platform Tests for Greenmate & Morningmate');
  console.log('=' .repeat(70));
  
  const testFiles = [
    'unified-flow-test.spec.js',           // NEW: Unified flow testing for all platforms
    'comprehensive-platform-tests.spec.js', // Our comprehensive test
    'authentication.spec.js',               // Login, forgot password tests
    'signup.spec.js',                      // Signup flow tests
    'homepage.spec.js',                    // Homepage functionality
    'forms.spec.js',                       // Form validation tests
    'navigation.spec.js'                   // Navigation tests
  ];

  const startTime = Date.now();
  const results = [];

  for (const testFile of testFiles) {
    console.log(`\n📋 Running: ${testFile}`);
    console.log('-'.repeat(50));
    
    try {
      const command = `npx playwright test ${testFile} --config=playwright.config.js --reporter=list`;
      
      const result = execSync(command, {
        cwd: __dirname,
        stdio: 'pipe',
        encoding: 'utf8',
        timeout: 300000 // 5 minutes per test file
      });
      
      console.log(`✅ ${testFile} - PASSED`);
      console.log(result);
      
      results.push({
        file: testFile,
        status: 'PASSED',
        output: result
      });
      
    } catch (error) {
      console.log(`❌ ${testFile} - FAILED`);
      console.log('Error output:', error.stdout);
      console.log('Error details:', error.stderr);
      
      results.push({
        file: testFile,
        status: 'FAILED',
        error: error.message,
        output: error.stdout,
        stderr: error.stderr
      });
    }
  }

  // Generate summary report
  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  
  console.log('\n' + '='.repeat(70));
  console.log('📊 TEST EXECUTION SUMMARY');
  console.log('='.repeat(70));
  
  const passed = results.filter(r => r.status === 'PASSED').length;
  const failed = results.filter(r => r.status === 'FAILED').length;
  
  console.log(`Total Test Files: ${results.length}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`⏱️  Total Duration: ${duration}s`);
  
  console.log('\nDetailed Results:');
  console.log('-'.repeat(50));
  
  results.forEach(result => {
    const status = result.status === 'PASSED' ? '✅' : '❌';
    console.log(`${status} ${result.file} - ${result.status}`);
    
    if (result.status === 'FAILED') {
      console.log(`   Error: ${result.error}`);
    }
  });

  // Save detailed report to file
  const reportData = {
    timestamp: new Date().toISOString(),
    duration: duration,
    summary: { total: results.length, passed, failed },
    results: results
  };

  const fs = require('fs');
  const reportPath = path.join(__dirname, 'test-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
  
  console.log(`\n📄 Detailed report saved to: ${reportPath}`);
  console.log('\nTo run individual test suites:');
  console.log('npx playwright test unified-flow-test.spec.js');
  console.log('npx playwright test comprehensive-platform-tests.spec.js');
  console.log('npx playwright test authentication.spec.js');
  console.log('npx playwright test signup.spec.js');
  console.log('\nOr use the unified test runner:');
  console.log('node run-unified-tests.js all          # All platform flows');
  console.log('node run-unified-tests.js morningmate  # Morningmate only');
  console.log('node run-unified-tests.js yachts       # Yachts only');
  
  return results;
}

// Execute if run directly
if (require.main === module) {
  runComprehensiveTests().catch(console.error);
}

module.exports = { runComprehensiveTests };