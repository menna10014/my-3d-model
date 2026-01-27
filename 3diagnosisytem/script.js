let engine, scene, camera, hl;
let originalScales = {};

const organs = {
    "chest": {ar:"الصدر", en:"Chest / Thorax"},
    "belly": {ar:"البطن", en:"Abdomen"},
    "head": {ar:"الرأس", en:"Head"},
    "arm": {ar:"الذراع", en:"Arm"},
    "leg": {ar:"الساق", en:"Leg"}
};

document.getElementById("loginBtn").onclick = () => {
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("mainPage").classList.remove("hidden");
    initBabylon();
};

function initBabylon(){
    const canvas = document.getElementById("renderCanvas");
    engine = new BABYLON.Engine(canvas, true);
    scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0.95, 0.95, 0.95, 1);

    camera = new BABYLON.ArcRotateCamera("camera", -Math.PI/2, Math.PI/2.5, 110, new BABYLON.Vector3(0, 10, 0), scene);
    camera.attachControl(canvas, true);

    new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);
    hl = new BABYLON.HighlightLayer("hl1", scene);

    BABYLON.SceneLoader.Append("", "scene.glb", scene, function(){
        scene.meshes.forEach(m => {
            if (m.name !== "__root__") {
                originalScales[m.name] = m.scaling.clone();
                m.actionManager = new BABYLON.ActionManager(scene);
                m.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger, () => {
                    onSelect(m);
                }));
            }
        });
    });

    engine.runRenderLoop(() => scene.render());
}

function onSelect(mesh) {
    const key = mesh.name.toLowerCase();
    const data = organs[key] || {ar: mesh.name, en: "Organ"};

    scene.meshes.forEach(m => {
        if (m !== mesh && m.name !== "__root__") {
            BABYLON.Animation.CreateAndStartAnimation("f", m, "visibility", 30, 15, m.visibility, 0.1, 0);
        } else if (m === mesh) {
            m.visibility = 1;
            const targetS = originalScales[m.name].scale(1.4);
            BABYLON.Animation.CreateAndStartAnimation("s", m, "scaling", 30, 15, m.scaling, targetS, 0);
            camera.setTarget(mesh.absolutePosition);
        }
    });

    hl.addMesh(mesh, BABYLON.Color3.FromHexString("#ff4d4d"));
    document.getElementById("arName").innerText = data.ar;
    document.getElementById("enName").innerText = data.en;
    document.getElementById("selectionOverlay").classList.remove("hidden");

    setTimeout(() => {
        window.location.href = `chat.html?region=${key}`;
    }, 1200);
}