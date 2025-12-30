class PascalSimulator {
    constructor() {
        // Inputs
        this.d1Input = document.getElementById('d1');
        this.d2Input = document.getElementById('d2');
        this.massInput = document.getElementById('mass');

        // Displays
        this.d1Val = document.getElementById('d1-val');
        this.d2Val = document.getElementById('d2-val');
        this.massVal = document.getElementById('mass-val');
        this.f1Result = document.getElementById('f1-result');
        this.weightLabel = document.getElementById('weight-label');

        // Visual Elements
        this.cyl1Wrapper = document.querySelector('.cylinder-wrapper.left');
        this.cyl2Wrapper = document.querySelector('.cylinder-wrapper.right');
        this.piston1 = document.getElementById('piston1');
        this.piston2 = document.getElementById('piston2');
        this.carContainer = document.getElementById('car-container');
        this.liftBtn = document.getElementById('lift-btn');
        this.resetBtn = document.getElementById('reset-btn');

        // Constants
        this.g = 9.8; // m/s^2

        // State
        this.isLifted = false;

        this.init();
    }

    init() {
        // Event Listeners
        this.d1Input.addEventListener('input', () => this.update());
        this.d2Input.addEventListener('input', () => this.update());
        this.massInput.addEventListener('input', () => this.update());

        this.liftBtn.addEventListener('click', () => this.toggleLift());
        this.resetBtn.addEventListener('click', () => this.reset());

        // Initial Calculation
        this.update();
    }

    update() {
        const d1 = parseFloat(this.d1Input.value); // cm
        const d2 = parseFloat(this.d2Input.value); // cm
        const mass = parseFloat(this.massInput.value); // kg

        // Update Text Displays
        this.d1Val.textContent = `${d1} cm`;
        this.d2Val.textContent = `${d2} cm`;
        this.massVal.textContent = `${mass} kg`;
        this.weightLabel.textContent = `${mass} kg`;

        // Physics Calculation: F1 / A1 = F2 / A2
        // F1 = F2 * (A1 / A2)
        // Ratio of Areas = (d1/d2)^2
        const f2 = mass * this.g; // Weight of car (Newtons)
        const areaRatio = Math.pow(d1 / d2, 2);
        const f1 = f2 * areaRatio;

        this.f1Result.textContent = `${f1.toFixed(1)} N`;

        // Update Visual Proportions (Visual scale only, clamped)
        // We map d1 and d2 to pixel widths for the CSS
        const viewportWidth = window.innerWidth;
        const isSmallScreen = viewportWidth < 500;
        
        // Use a smaller scale factor on mobile to prevent overflow
        const dynamicScale = isSmallScreen ? 1.0 : 1.5;
        const maxW2 = isSmallScreen ? Math.min(250, viewportWidth - 100) : 350;

        let w1 = Math.max(50, Math.min(120, d1 * dynamicScale));
        let w2 = Math.max(80, Math.min(maxW2, d2 * dynamicScale));

        this.cyl1Wrapper.style.width = `${w1}px`;
        this.cyl2Wrapper.style.width = `${w2}px`;

        // Reset animation if inputs change to avoid physics inconsistencies ensuring new state is clean
        if (this.isLifted) {
            this.reset();
        }
    }

    toggleLift() {
        if (this.isLifted) return;

        this.isLifted = true;
        this.liftBtn.disabled = true;
        this.liftBtn.textContent = "Levantando...";

        const d1 = parseFloat(this.d1Input.value);
        const d2 = parseFloat(this.d2Input.value);

        // Calculate displacement
        // A1 * h1 = A2 * h2  => Volume conservation
        // Let's assume input piston moves down by a fixed visual amount, say 100px (h1)
        // Then h2 = h1 * (A1 / A2) = h1 * (d1/d2)^2
        const h1_visual = 100; // pixels
        let h2_calculated = h1_visual * Math.pow(d1 / d2, 2);

        // Clamp h2 to reasonable visual limits so it doesn't look broken in extreme cases
        // Min: 5px (barely moving), Max: 150px (reasonable screen space)
        const h2_visual = Math.max(5, Math.min(150, h2_calculated));

        this.piston1.style.transform = `translateY(${h1_visual}px)`;
        // Piston 1 rod should also move? The rod is part of the piston div in HTML structure or separate?
        // HTML: rod is child of cylinder wrapper, sibling to piston. 
        // We specifically target piston1 div transform. Ideally rods move too.
        // Actually, rod is static in my CSS (position: absolute). I should move rod with piston?
        // Rod is inside .cylinder-wrapper, piston is inside .cylinder-wrapper. 
        // Better: Rod is attached to piston visually? 
        // Let's target the Rod if we want, or just let Piston move away from rod?
        // Let's apply transform to rod1 too? Or restructure HTML so Rod is child of piston?
        // Current HTML: rod1 is sibling.
        const rod1 = document.getElementById('rod1');
        rod1.style.transition = 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)';
        rod1.style.transform = `translate(-50%, ${h1_visual}px)`; // Maintain x centering

        // Output Side
        // Move Car and Piston 2 UP
        const piston2 = document.getElementById('piston2');
        const car = document.getElementById('car-container');

        piston2.style.transition = 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)';
        car.style.transition = 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)';

        piston2.style.transform = `translateY(-${h2_visual}px)`;
        car.style.transform = `translate(-50%, -${h2_visual}px)`;

        setTimeout(() => {
            this.liftBtn.textContent = "Levantado";
            this.liftBtn.disabled = false; // Maybe change to "Bajar"?
            this.liftBtn.onclick = () => this.reset();
            this.liftBtn.textContent = "Bajar";
        }, 1000);
    }

    reset() {
        this.isLifted = false;

        // Reset Transforms
        this.piston1.style.transform = 'translateY(0)';
        const rod1 = document.getElementById('rod1');
        rod1.style.transform = 'translate(-50%, 0)';

        this.piston2.style.transform = 'translateY(0)';
        this.carContainer.style.transform = 'translate(-50%, 0)';

        // Reset Button
        this.liftBtn.textContent = "Levantar Coche";
        this.liftBtn.disabled = false;
        // Rebind click to toggleLift (handled by wiping onclick or just consistent state check)
        // I used addEventListener in init(), but in toggleLift I overwrote onclick? 
        // No, I updated properties. Let's fix the event logic.

        // Actually, cleaner is just to have one handler that checks state
        this.liftBtn.onclick = null; // Remove temporary override
        // The original addEventListener still exists! 
        // So clicking it again will trigger toggleLift.
        // But inside toggleLift I check `if (this.isLifted) return`. 
        // So I need to update that logic or just handle state properly.

        // Better logic:
        // Button -> handleClick
        // handleClick -> if lifted ? descend() : lift()
    }
}

// Instantiate
const sim = new PascalSimulator();

// Fix the button Logic patch
sim.liftBtn.onclick = null; // Clear any previous
// Remove the addEventListener from init to avoid duplicates if I re-run this logic?
// No, this is a fresh file load. 
// Let's just rewrite the init/toggle logic to be robust.

sim.liftBtn.replaceWith(sim.liftBtn.cloneNode(true)); // Hack to clear listeners
sim.liftBtn = document.getElementById('lift-btn'); // Re-get ref

sim.liftBtn.addEventListener('click', () => {
    if (sim.isLifted) {
        sim.reset();
    } else {
        sim.toggleLift();
    }
});
