import fs from 'fs';
import path from 'path';

const testDir = __dirname;

let passed = 0;
let failed = 0;

async function runTests() {
    const files = fs.readdirSync(testDir);

    for (const file of files) {
        if (file.endsWith('.test.ts')) {
            console.log(`\nRunning tests in: ${file}`);
            try {
                const testModule = await import(path.join(testDir, file));
                for (const testName in testModule) {
                    if (typeof testModule[testName] === 'function') {
                        try {
                            testModule[testName]();
                            console.log(`  \x1b[32m✓ ${testName}\x1b[0m`);
                            passed++;
                        } catch (error: any) {
                            console.error(`  \x1b[31m✗ ${testName}\x1b[0m`);
                            console.error(`    ${error.message}`);
                            failed++;
                        }
                    }
                }
            } catch (error) {
                console.error(`\nFailed to load test file: ${file}`, error);
                failed++;
            }
        }
    }

    console.log(`\n\nTest Summary:`);
    console.log(`  \x1b[32mPassed: ${passed}\x1b[0m`);
    console.log(`  \x1b[31mFailed: ${failed}\x1b[0m`);
    console.log(`  Total: ${passed + failed}`);

    if (failed > 0) {
        process.exit(1);
    }
}

export function assertEqual(actual: any, expected: any, message?: string) {
    if (actual !== expected) {
        throw new Error(message || `Assertion failed: ${actual} !== ${expected}`);
    }
}

export function assertDeepEqual(actual: any, expected: any, message?: string) {
    try {
        const actualJson = JSON.stringify(actual);
        const expectedJson = JSON.stringify(expected);
        if (actualJson !== expectedJson) {
            throw new Error(message || `Assertion failed: \nExpected: ${expectedJson}\nActual:   ${actualJson}`);
        }
    } catch (e) {
         throw new Error(message || `Assertion failed during deep equal comparison.`);
    }
}


runTests();
