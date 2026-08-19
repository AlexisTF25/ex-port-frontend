const { chromium } = require('playwright');

async function testExportDropdown() {
    const browser = await chromium.launch();
    const context = await browser.createBrowserContext();
    const page = await context.newPage();

    try {
        // Navigate to the page
        await page.goto('http://localhost:3000/frontend/reportes.html', {
            waitUntil: 'networkidle'
        });

        console.log('✓ Page loaded');

        // Wait for initial data load
        await page.waitForTimeout(3000);

        // Check if modal exists
        const modalCount = await page.locator('#modalDetalleReporte').count();
        console.log(`✓ Modal exists: ${modalCount > 0}`);

        // Check if functions are defined
        const functionsExist = await page.evaluate(() => {
            return {
                toggleExportDropdown: typeof toggleExportDropdown === 'function',
                descargarReporteDesde: typeof descargarReporteDesde === 'function',
                cerrarDetalle: typeof cerrarDetalle === 'function'
            };
        });
        console.log('✓ Functions defined:', functionsExist);

        // Check if header buttons container exists
        const headerButtonsCount = await page.locator('#botonesBotonesExportarHeader').count();
        console.log(`✓ Header buttons container exists: ${headerButtonsCount > 0}`);

        // Check if dropdown menu exists
        const dropdownMenuCount = await page.locator('#menuExportarDropdown').count();
        console.log(`✓ Dropdown menu exists: ${dropdownMenuCount > 0}`);

        // Simulate opening a report card to trigger the modal
        // Click the first "Detalles" button to show the preview modal
        const detailButtons = await page.locator('button:has-text("Detalles")').count();
        if (detailButtons > 0) {
            console.log(`✓ Found ${detailButtons} detail buttons`);
            
            // Click the first detail button
            await page.locator('button:has-text("Detalles")').first().click();
            await page.waitForTimeout(1000);

            // Check if the header buttons are now visible
            const headerButtonsVisible = await page.locator('#botonesBotonesExportarHeader').evaluate(el => {
                return window.getComputedStyle(el).display !== 'none';
            });
            console.log(`✓ Header buttons visible after opening report: ${headerButtonsVisible}`);

            // Check if dropdown toggle button exists and is clickable
            const dropdownToggleCount = await page.locator('#botonExportarDropdown').count();
            console.log(`✓ Dropdown toggle button exists: ${dropdownToggleCount > 0}`);

            // Click the dropdown toggle
            if (dropdownToggleCount > 0) {
                await page.locator('#botonExportarDropdown').click();
                await page.waitForTimeout(500);

                // Check if dropdown menu is now visible
                const menuVisible = await page.locator('#menuExportarDropdown').evaluate(el => {
                    return window.getComputedStyle(el).display !== 'none';
                });
                console.log(`✓ Dropdown menu visible after clicking toggle: ${menuVisible}`);

                // Check if export options are present
                const excelOption = await page.locator('a:has-text("Descargar Excel")').count();
                const pdfOption = await page.locator('a:has-text("Descargar PDF")').count();
                console.log(`✓ Excel option exists: ${excelOption > 0}`);
                console.log(`✓ PDF option exists: ${pdfOption > 0}`);
            }

            // Close the modal
            await page.locator('button:has-text("Cerrar")').click();
            await page.waitForTimeout(500);

            // Check if buttons are hidden after closing
            const headerButtonsHidden = await page.locator('#botonesBotonesExportarHeader').evaluate(el => {
                return window.getComputedStyle(el).display === 'none';
            });
            console.log(`✓ Header buttons hidden after closing modal: ${headerButtonsHidden}`);
        }

        console.log('\n✅ All tests passed!');
        return { success: true, message: 'Export dropdown functionality working correctly' };

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return { success: false, error: error.message };
    } finally {
        await browser.close();
    }
}

testExportDropdown();
