document.addEventListener('DOMContentLoaded', () => {
    
    // --- Universal 3D Kinematic Render Loop ---
    const idleModels = document.querySelectorAll('.idle-model');
    
    if (idleModels.length > 0) {
        function renderLoop() {
            const time = performance.now() / 1000; 
            
            const idleX = Math.sin(time * 1.5) * 1.5;  
            const idleY = Math.sin(time * 1.0) * 3;   
            const idleZ = Math.sin(time * 1.2) * 1.5;   
            
            const baseZOffset = 15; 
            
            const pitchX = idleX;   
            const tumbleY = idleY;  
            const topSpinZ = baseZOffset + idleZ; 
            
            idleModels.forEach(model => {
                model.setAttribute('orientation', `${pitchX}deg ${tumbleY}deg ${topSpinZ}deg`);
            });
            
            requestAnimationFrame(renderLoop);
        }
        renderLoop();
    }

        // --- Tag Overflow Logic (Tier 2 Grid) ---
    const MAX_TAGS = 4;
    const tagContainers = document.querySelectorAll('.tag-container');
    
    tagContainers.forEach(container => {
        const tags = Array.from(container.querySelectorAll('.skill-tag'));
        
        if (tags.length > MAX_TAGS) {
            let hiddenCount = 0;
            
            tags.forEach((tag, index) => {
                if (index >= MAX_TAGS) {
                    tag.style.display = 'none';
                    hiddenCount++;
                }
            });
            
            if (hiddenCount > 0) {
                const overflowTag = document.createElement('span');
                overflowTag.classList.add('skill-tag');
                overflowTag.textContent = `+${hiddenCount} more`;
                container.appendChild(overflowTag);
            }
        }
    });

    // --- Architecture Diagram Hover Logic ---
    const archNodes = document.querySelectorAll('.arch-node');
    const archTitle = document.getElementById('arch-title');
    const archDesc = document.getElementById('arch-desc');
    const archLinks = document.querySelectorAll('.arch-link');

    if (archNodes.length > 0) {
        archNodes.forEach(node => {
            node.addEventListener('mouseenter', () => {
                // Update text panel
                archTitle.textContent = node.getAttribute('data-title');
                archDesc.textContent = node.getAttribute('data-desc');
                
                // Highlight the specific node
                node.classList.add('active');
                
                // Route signal flows based on the data-links array
                const linkIds = node.getAttribute('data-links').split(',');
                linkIds.forEach(id => {
                    const link = document.getElementById(id);
                    if (link) link.classList.add('active-link');
                });
            });

            node.addEventListener('mouseleave', () => {
                // Reset panel text
                archTitle.textContent = 'Hover over a component';
                archDesc.textContent = 'Explore the logical flow and physical integration of the control system.';
                
                // Clear all active highlights
                node.classList.remove('active');
                archLinks.forEach(link => link.classList.remove('active-link'));
            });
        });
    }
});

/* ==========================================================================
   Motion (motion.dev) — entrance animations
   Content is fully visible without JS or with reduced motion; elements are
   only hidden right before Motion animates them in.
   ========================================================================== */
(() => {
    const M = window.Motion;
    if (!M || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { animate, inView, stagger } = M;

    // Hero corners settle in on load
    const corners = document.querySelectorAll('.hero-container .corner, .hero-left-content');
    if (corners.length) {
        animate(corners, { opacity: [0, 1], y: [8, 0] }, { duration: 0.6, delay: stagger(0.08), ease: [0.22, 1, 0.36, 1] });
    }

    // Groups reveal as they scroll into view; children stagger
    document.querySelectorAll('[data-reveal]').forEach(group => {
        const items = group.matches('[data-reveal="children"]') ? [...group.children] : [group];
        const below = group.getBoundingClientRect().top > window.innerHeight * 0.9;
        if (!below) return;                       // already on screen: leave it alone
        items.forEach(el => { el.style.opacity = 0; });
        inView(group, () => {
            animate(items, { opacity: [0, 1], y: [14, 0] }, { duration: 0.5, delay: stagger(0.06), ease: [0.22, 1, 0.36, 1] });
        }, { margin: '0px 0px -10% 0px' });
    });
})();
