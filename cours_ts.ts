/*****************************************
 *  LE JEU DE LA VIE DE CONWAY(1970)
 *
 *  on a une grille de cellules carrées :
 *  - 1 = vivante
 *  - 0 = morte
 *
 *  A chaque tour(generation) on applique simplement 4 règles
 *
 *  REGLE 1 - Sous population :
 *  Une cellule vivante avec moins de 2 voisines vivantes --> elle meurt
 *
 *  REGLE 2 - Surpopulation :
 *  Une cellule vivante avec plus de 3 voisine vivante --> elle meurt
 *
 *  REGLE 3 - Stase
 *  Une cellule vivante avec 2 ou 3 voisine vivante --> survit
 *
 *  REGLE 4 : Naissance
 *  Une cellule morte avec exactement 3 voisines vivantes --> devient vivante
 ***************************************/

// Paramètre principal de notre simulation

const CELL_SIZE = 10 // taille d'une cellule en pixels
const ALIVE_COLOR = "#FFFFFF"; // couleur cellules vivantes
const DEAD_COLOR = "#000000"; // couleur cellules mortes
const GRID_COLOR = "#222"; // couleur de la grille

// Les variables globals

let canvas: HTMLCanvasElement = document.getElementById("canvas") as HTMLCanvasElement;
let ctx: CanvasRenderingContext2D = canvas.getContext("2d") as CanvasRenderingContext2D;
let btnStop: HTMLButtonElement = document.getElementById("btn-stop") as HTMLButtonElement;

let cols: number = 500;
let rows: number = 500;

let grid: number[][];  // grille actuelle
let nextGrid: number[][]; // grille temporaire (buffer)

let pause = false;
let animationId = 0;

// LE ZOOM

let zoom = 1 // zoom minimum
let camX = 0;
let camY = 0;

const MIN_ZOOM = 1;
const MAX_ZOOM = 20;

// drag horizontal et verticale

let isDragging = false;
let didDrag = false;
let dragStartX = 0;
let dragStartY = 0;

let camStartX = 0;
let camStartY = 0;


// CREATION D'UNE GRILLE VIDE (Remplie de cellules mortes)

function initGrid(): number[][] {
    const g: number[][] = [];
    for(let i = 0; i < rows; i++){
        const row: number[] = []; // on reinitialise la ligne pour en faire une autre
        for(let j = 0; j < cols; j++){
            row.push(0)
        }
        g.push(row)
    }
    return g;
}


// REMPLIR DE CELLULES VIVANTES ALEATOIRE

function randomizeGrid(density: number = 0.3): void{
        for(let i = 0; i < rows; i++){
            for(let j = 0; j < cols; j++){
                grid[i]![j] = Math.random() < density ? 1 : 0; // equivalent à 30% de cellules vivantes dans la grille
            }
        }
}

// EFFACE TOUTES LES CELLULES VIVANTES

function clearGrid(): void{
    for(let i = 0; i < rows; i++){
        for(let j = 0; j < cols; j++){
            grid[i]![j] = 0;
        }
    }
}

// FONCTION QUI COMPTE LE NOMBRE DE CELLULES VIVANTES POUR CHAQUES CELLULES

function countNeighbours(x: number, y: number): number {
    let count = 0;

    for (let j = -1; j <= 1; j++){
        for (let i = -1; i <= 1; i++){
            if(i === 0 && j === 0) continue; // On ignore la cellule elle même

            // on va déclaré les postion des cellule par rapport à la cellule principal

            const nx = x + i;
            const ny = y + j

            // Ici on verifie que la cellule voisine existe
            // car on ne compte pas les cellules hors de la grille ( par exemple tout en haut ou tout à droite)

            if ( nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
                count += grid[ny][nx];
            }

        }
    }
    return count;
}

// ON APPLIQUE LES REGLE DU JEU DE LA VIE

function step(): void {
    
    nextGrid = initGrid();
    for(let y = 0; y < rows; y++){
        for(let x = 0; x < cols; x++){

            const aliveNeighbours = countNeighbours(x, y);
            const cell = grid[y]![x]!;

            // REGLES DU JEU

            // SOUS POP ou SUR POP

            if (cell === 1 && (aliveNeighbours < 2 || aliveNeighbours > 3) ){
                nextGrid[y][x] = 0 // la cellule meurt
            }
            else if (cell === 0 && aliveNeighbours === 3){
                nextGrid[y][x] = 1 // la cellule nait
            }
            else {
                nextGrid[y][x] = cell; // elle reste identique
            }
        }
        }
    grid = nextGrid
    nextGrid = [];
}

function draw(): void {

    // efface tout
    ctx.fillStyle = DEAD_COLOR;
    ctx.fillRect(0 , 0, canvas.width, canvas.height)


    const {startX, startY, endX, endY} = getVisibleBounds();


    // Dessine les cellules vivantes
    ctx.fillStyle = ALIVE_COLOR;
    for (let y = startY; y < endY; y++) {
        for (let x = startX; x < endX; x++) {
            if(grid[y]![x]! === 1){
                ctx.fillRect((x - camX) * zoom, (y - camY) * zoom, Math.ceil(zoom), Math.ceil(zoom));
            }
        }
        }

}

function freezeAnimation(): void {
    pause = !pause;
    if (pause){
        btnStop.innerText = "Stop";
        loop();
    } else {
        btnStop.innerText = "Start";
       cancelAnimationFrame(animationId)
    }
}

btnStop.addEventListener("click", freezeAnimation);


canvas.addEventListener("wheel", (e) => {
    // quand la souris sera sur le canvas
    // nous allons empêcher son comportement par defaut.
    // c'est à dire scroller.
    e.preventDefault();

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const worldX = camX + mouseX / zoom;
    const worldY = camY + mouseY / zoom;

    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    zoom *= zoomFactor;

    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));

    camX = worldX - mouseX / zoom;
    camY = worldY - mouseY / zoom;

})

function getVisibleBounds() {
    const startX = Math.max(0, Math.floor(camX));
    const startY = Math.max(0, Math.floor(camY));

    const endX = Math.min(
        cols,
        Math.ceil(camX + canvas.width / zoom)
    );

    const endY = Math.min(
        rows,
        Math.ceil(camY + canvas.height / zoom)
    );

    return { startX, startY, endX, endY };
}

canvas.addEventListener("mousedown", (e) => {
    if( e.button !== 0) return;

    isDragging = true;
    didDrag = false;

    dragStartX = e.clientX;
    dragStartY = e.clientY;

    camStartX = camX;
    camStartY = camY;
})

canvas.addEventListener("mousemove", (e) => {
    if(!isDragging) return;

    const dx = (e.clientX - dragStartX) / zoom;
    const dy = (e.clientY - dragStartY) / zoom;

    if ( Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 ){
        didDrag = true;
    }

    camX = camStartX - dx;
    camY = camStartY - dy;

})

function stopDrag() {
    isDragging = false;
}

canvas.addEventListener("mouseup", stopDrag);
canvas.addEventListener("mouseup", (e) => {
    if( e.button !== 0) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const worldX = Math.floor(camX + mouseX / zoom);
    const worldY = Math.floor(camY + mouseY / zoom);

    if( worldX >= 0 && worldX < cols && worldY >= 0 && worldY < rows) {
        // grid[worldY][worldX] ^= 1;
        if(grid[worldY][worldX] === 0){
            grid[worldY][worldX] = 1;
        }else{
            grid[worldY][worldX] = 0;
        }
    }
        draw();
        isDragging = false;

});

// quanbd on relache le bouton souris
canvas.addEventListener("mouseleave", stopDrag); // quand la souris sort du canvas


grid = initGrid();
nextGrid = initGrid();
randomizeGrid();

camX = cols/2 - canvas.width / (2 * zoom);
camY = rows/2 - canvas.height / (2 * zoom);

function loop(): void {
    if (!pause) return;
    step();
    draw();
    animationId = requestAnimationFrame(loop);
}

draw()
loop();

console.log(grid);