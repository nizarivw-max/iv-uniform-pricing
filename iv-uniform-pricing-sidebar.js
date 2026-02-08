/**
 * IV Uniform Order Form - Sticky Sidebar Pricing Calculator
 * Shows a fixed sidebar on the right with dynamic total calculation
 */

(function() {
    'use strict';
    
    console.log('IV Pricing Sidebar: Script loaded and starting...');
    
    // Field mapping
    const QUANTITY_FIELDS = {
        // Accessories
        'element_68': 'Adult Ties',
        'element_69': 'Youth Ties', 
        'element_70': 'Youth Scarves',
        'element_71': 'Adult Scarves',
        'element_72': 'Dupattas',
        
        // Adult Female Long Sleeve
        'element_86': 'AF Long XS',
        'element_167': 'AF Long S',
        'element_168': 'AF Long M',
        'element_169': 'AF Long L',
        'element_170': 'AF Long XL',
        'element_171': 'AF Long 2XL',
        'element_172': 'AF Long 3XL',
        'element_173': 'AF Long 4XL',
        'element_174': 'AF Long 5XL',
        'element_175': 'AF Long 6XL',
        
        // Adult Female Short Sleeve
        'element_76': 'AF Short XS',
        'element_182': 'AF Short S',
        'element_181': 'AF Short M',
        'element_180': 'AF Short L',
        'element_179': 'AF Short XL',
        'element_178': 'AF Short 2XL',
        'element_177': 'AF Short 3XL',
        'element_185': 'AF Short 4XL',
        'element_184': 'AF Short 5XL',
        'element_183': 'AF Short 6XL',
        
        // Adult Male Short Sleeve
        'element_88': 'AM Short S',
        'element_97': 'AM Short M',
        'element_106': 'AM Short L',
        'element_101': 'AM Short XL',
        'element_110': 'AM Short 2XL',
        'element_114': 'AM Short 3XL',
        'element_116': 'AM Short 4XL',
        'element_119': 'AM Short 5XL',
        'element_124': 'AM Short 6XL',
        
        // Adult Male Long Sleeve
        'element_93': 'AM Long XS',
        'element_87': 'AM Long S',
        'element_96': 'AM Long M',
        'element_105': 'AM Long L',
        'element_102': 'AM Long XL',
        'element_107': 'AM Long 2XL',
        'element_113': 'AM Long 3XL',
        'element_115': 'AM Long 4XL',
        'element_120': 'AM Long 5XL',
        'element_123': 'AM Long 6XL',
        
        // Youth
        'element_92': 'Youth XS',
        'element_90': 'Youth S',
        'element_95': 'Youth M',
        'element_103': 'Youth L',
        'element_98': 'Youth XL',
        'element_109': 'Youth 2XL',
        'element_111': 'Youth 3XL',
        'element_117': 'Youth 4XL',
        'element_122': 'Youth 5XL',
        'element_125': 'Youth 6XL'
    };
    
    // Storage for field values (persists across page changes)
    let orderData = {};
    
    // Extract price from label
    function extractPriceFromLabel(fieldId) {
        const field = document.getElementById(fieldId);
        if (!field) return 0;
        
        const li = field.closest('li');
        if (!li) return 0;
        
        const label = li.querySelector('label');
        if (!label) return 0;
        
        const labelText = label.textContent;
        const priceMatch = labelText.match(/\$(\d+\.?\d*)/);
        
        if (priceMatch) {
            return parseFloat(priceMatch[1]);
        }
        
        return 0;
    }
    
    function getFieldValue(fieldId) {
        const field = document.getElementById(fieldId);
        if (!field) {
            // Return stored value if field not on current page
            return orderData[fieldId]?.qty || 0;
        }
        
        const value = parseFloat(field.value) || 0;
        return value >= 0 ? value : 0;
    }
    
    function saveFieldData() {
        // Save current page's field values
        Object.keys(QUANTITY_FIELDS).forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                const qty = parseFloat(field.value) || 0;
                if (qty > 0) {
                    const price = extractPriceFromLabel(fieldId);
                    orderData[fieldId] = {
                        name: QUANTITY_FIELDS[fieldId],
                        qty: qty,
                        price: price
                    };
                } else {
                    // Remove if quantity is 0
                    delete orderData[fieldId];
                }
            }
        });
        
        // Store in sessionStorage to persist across page navigation
        try {
            sessionStorage.setItem('iv_order_data', JSON.stringify(orderData));
        } catch(e) {
            console.log('IV Pricing: Could not save to sessionStorage');
        }
    }
    
    function loadFieldData() {
        // Load from sessionStorage
        try {
            const stored = sessionStorage.getItem('iv_order_data');
            if (stored) {
                orderData = JSON.parse(stored);
                console.log('IV Pricing: Loaded order data:', Object.keys(orderData).length, 'items');
            }
        } catch(e) {
            console.log('IV Pricing: Could not load from sessionStorage');
        }
    }
    
    function calculateTotal() {
        let total = 0;
        let itemCount = 0;
        let breakdown = [];
        
        // Calculate from stored data
        Object.keys(orderData).forEach(fieldId => {
            const item = orderData[fieldId];
            const subtotal = item.qty * item.price;
            total += subtotal;
            itemCount++;
            breakdown.push({
                name: item.name,
                qty: item.qty,
                price: item.price,
                subtotal: subtotal
            });
        });
        
        return {
            total: total,
            itemCount: itemCount,
            breakdown: breakdown
        };
    }
    
    function createSidebar() {
        // Remove existing sidebar if present
        const existing = document.getElementById('iv_sidebar');
        if (existing) {
            existing.remove();
        }
        
        const sidebar = document.createElement('div');
        sidebar.id = 'iv_sidebar';
        sidebar.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            width: 300px;
            max-height: calc(100vh - 40px);
            background: linear-gradient(135deg, #ffffff 0%, #f8fbff 100%);
            border: 3px solid #2c5aa0;
            border-radius: 12px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.15);
            z-index: 99999;
            overflow: hidden;
            font-family: Arial, sans-serif;
        `;
        
        sidebar.innerHTML = `
            <div style="background: #2c5aa0; color: white; padding: 15px; font-weight: bold; font-size: 18px; text-align: center;">
                Order Summary
            </div>
            <div id="iv_sidebar_content" style="padding: 15px; max-height: calc(100vh - 180px); overflow-y: auto;">
                <div style="text-align: center; color: #999; padding: 20px;">
                    No items yet
                </div>
            </div>
            <div style="background: #f0f7ff; padding: 15px; border-top: 2px solid #2c5aa0;">
                <div id="iv_sidebar_total" style="font-size: 24px; font-weight: bold; color: #2c5aa0; text-align: center;">
                    Total: $0.00
                </div>
            </div>
            <div id="iv_sidebar_toggle" style="position: absolute; top: 50%; left: -30px; background: #2c5aa0; color: white; padding: 10px 8px; cursor: pointer; border-radius: 5px 0 0 5px; transform: translateY(-50%); font-size: 12px; writing-mode: vertical-rl; text-orientation: mixed;">
                CART
            </div>
        `;
        
        document.body.appendChild(sidebar);
        
        // Add collapse/expand functionality
        const toggle = document.getElementById('iv_sidebar_toggle');
        let isCollapsed = false;
        
        toggle.addEventListener('click', function() {
            isCollapsed = !isCollapsed;
            if (isCollapsed) {
                sidebar.style.right = '-280px';
                toggle.textContent = 'SHOW';
            } else {
                sidebar.style.right = '20px';
                toggle.textContent = 'CART';
            }
        });
        
        console.log('IV Pricing: Sidebar created');
    }
    
    function updateSidebar() {
        saveFieldData();
        const result = calculateTotal();
        
        const contentDiv = document.getElementById('iv_sidebar_content');
        const totalDiv = document.getElementById('iv_sidebar_total');
        
        if (!contentDiv || !totalDiv) return;
        
        // Update total
        totalDiv.textContent = 'Total: $' + result.total.toFixed(2);
        
        // Update items
        if (result.itemCount === 0) {
            contentDiv.innerHTML = `
                <div style="text-align: center; color: #999; padding: 20px;">
                    No items yet
                </div>
            `;
        } else {
            let html = '<div style="font-size: 12px;">';
            
            result.breakdown.forEach(item => {
                html += `
                    <div style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #e0e0e0;">
                        <div style="font-weight: bold; color: #333; margin-bottom: 4px;">${item.name}</div>
                        <div style="color: #666;">
                            ${item.qty} × $${item.price.toFixed(2)} = <span style="font-weight: bold; color: #2c5aa0;">$${item.subtotal.toFixed(2)}</span>
                        </div>
                    </div>
                `;
            });
            
            html += '</div>';
            contentDiv.innerHTML = html;
        }
        
        console.log('IV Pricing: Sidebar updated - Total:', result.total);
    }
    
    function attachEventListeners() {
        console.log('IV Pricing: Attaching event listeners...');
        
        let attachedCount = 0;
        
        Object.keys(QUANTITY_FIELDS).forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('change', updateSidebar);
                field.addEventListener('input', updateSidebar);
                field.addEventListener('blur', updateSidebar);
                attachedCount++;
            }
        });
        
        console.log('IV Pricing: Attached listeners to', attachedCount, 'fields');
        
        // Listen for page navigation
        document.addEventListener('click', function(e) {
            if (e.target && (e.target.matches('input[type="submit"]') || e.target.matches('button'))) {
                // Save data before page change
                saveFieldData();
                
                setTimeout(function() {
                    // Recreate sidebar and reattach listeners on new page
                    if (!document.getElementById('iv_sidebar')) {
                        createSidebar();
                        attachEventListeners();
                        updateSidebar();
                    }
                }, 500);
            }
        });
    }
    
    function init() {
        console.log('IV Pricing: Initializing sidebar...');
        
        function runSetup() {
            // Wait for MachForm to be fully loaded
            var attempts = 0;
            var maxAttempts = 10;
            
            function trySetup() {
                attempts++;
                
                // Check if page is ready
                var form = document.querySelector('form[id^="form_"]');
                var body = document.body;
                
                if (form && body) {
                    console.log('IV Pricing: Form detected, creating sidebar...');
                    loadFieldData();
                    createSidebar();
                    attachEventListeners();
                    updateSidebar();
                    console.log('IV Pricing: Sidebar setup complete!');
                } else if (attempts < maxAttempts) {
                    console.log('IV Pricing: Waiting for form... attempt', attempts);
                    setTimeout(trySetup, 500);
                } else {
                    console.error('IV Pricing: Form not found after', maxAttempts, 'attempts');
                }
            }
            
            trySetup();
        }
        
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', runSetup);
        } else {
            // Page already loaded, wait a bit then run
            setTimeout(runSetup, 1000);
        }
    }
    
    // Start
    init();
    
    // Expose functions for testing
    window.ivRefreshSidebar = updateSidebar;
    window.ivGetOrderData = function() { return orderData; };
    window.ivClearOrder = function() {
        orderData = {};
        sessionStorage.removeItem('iv_order_data');
        updateSidebar();
    };
    
    console.log('IV Pricing Sidebar: Ready!');
    console.log('Commands: ivRefreshSidebar(), ivGetOrderData(), ivClearOrder()');
    
})();
