

//ПЕРЕМЕННЫЕ КАНВАСА
	const canvas = document.getElementById('game');
	const ctx = canvas.getContext('2d');
	let width = window.innerWidth;
	let height = window.innerHeight;
	let imageData = ctx.createImageData(width,height);
	let pixels = imageData.data;

//ФУНКЦИЯ ДЯЛ ПАРСИНГА ЦВЕТОВ
	function setColor(r,g,b,a)
	{
		const color = (a << 24) | (r << 16) | (g << 8) | b
		return color;
	}

	function getRGBA(color)
	{
		const a = (color >> 24) & 0xFF;
		const r = (color >> 16) & 0xFF;
		const g = (color >> 8) & 0xFF;
		const b = color & 0xFF;
		return [r,g,b,a];
	}
//ПЕРЕМЕННЫЕ С ОБЪЕКТОМ
//		id,x,y,hp,model,color,texture,scale,rotate,layer,clas,speed
	let entity = ["player",400,100,100,0,0,0,2,0,3,"player",5];

	const idNum = 0;
	const xNum = idNum + 1;
	const yNum = xNum + 1;
	const hpNum = yNum + 1;
	const modelNum = hpNum + 1;
	const colorNum = modelNum + 1;
	const textureNum = colorNum + 1;
	const scaleNum = textureNum + 1;
	const rotateNum = scaleNum + 1;
	const layerNum = rotateNum + 1;
	const classNum = layerNum + 1;
	const speedNum = classNum + 1;
	const lengthEntity = speedNum + 1;


//		x,y,model,texture,layer
	let object = [];
//		x1,y1,x2,y2,x3,y3
	const models = [
[
15,15,-15,15,-15,-15,15,-15,15,15,-15,-15
]
];

//ПЕРЕМЕННЫЕ ИГРЫ
	let playing = true;
	let keyDown = {};


//УСТАНОВКА РАЗМЕРА НА ВЕСЬ ЭКРАН КАНВАСУ
	function setSize()
	{
		width = window.innerWidth;
		height = window.innerHeight;
		canvas.width = width;
		canvas.height = height;
		imageData = ctx.createImageData(width,height);
		pixels = imageData.data;
	}

window.addEventListener('resize', () =>  {setSize();} );


//ОТРИСОВКА ПО ПИКСЕЛЯМ
	function drawPixel(x,y,r,g,b,a)
	{
		if(a === 0)return;
		x = Math.floor(x);
		y = Math.floor(y);
		if(x < 0 || x >= width || y < 0 || y >= height) return;
		const i = (y * width + x) * 4;
		if(a === 255)
		{
			pixels[i] = r;
			pixels[i + 1] = g;
			pixels[i + 2] = b;
			pixels[i + 3] = a;
		}else{
			if(pixels[i + 3] === 0)
			{
				pixels[i] = r;
				pixels[i + 1] = g;
				pixels[i + 2] = b;
				pixels[i + 3] = a;
			}else{
				const alpha = a / 255;
				const invAlpha = 1 - alpha;
				pixels[i] = r * alpha + invAlpha * pixels[i];
				pixels[i + 1] = g * alpha + invAlpha * pixels[i + 1];
				pixels[i + 2] = b* alpha + invAlpha * pixels[i + 2];
				pixels[i + 3] = Math.max(pixels[i + 3], a);
			}
		}
	}


//ОТРИСОВКА ТРИУГОЛЬНИКА
	function drawPolygon(x1,y1,x2,y2,x3,y3,r,g,b,a)
	{
		if(a === 0)return;

		let midleY = 0;
		let midleX = 0;

		let topX = 0;
		let topY = 0;

		let bottomX = 0;
		let bottomY = 0;

		if ((y1 >= y2 && y2 >= y3) || (y3 >= y2 && y2 >= y1)) {
			midleY = y2;
			midleX = x2;
		} else if ((y1 >= y3 && y3 >= y2) || (y2 >= y3 && y3 >= y1)) {
			midleY = y3;
			midleX = x3;
		} else {
			midleY = y1;
			midleX = x1;
		}


		if (y1 <= y2 && y1 <= y3) {
			topY = y1;
			topX = x1;
		} else if (y2 <= y1 && y2 <= y3) {
			topY = y2;
			topX = x2;
		} else {
			topY = y3;
			topX = x3;
		}

		if (y1 >= y2 && y1 >= y3) {
			bottomY = y1;
			bottomX = x1;
		} else if (y2 >= y1 && y2 >= y3) {
			bottomY = y2;
			bottomX = x2;
		} else {
			bottomY = y3;
			bottomX = x3;
		}

		const p4X = topX + ((bottomX - topX) / (bottomY - topY) * (midleY - topY));

		let step1= (midleX - topX) / (midleY - topY);
		let step2= (p4X - topX) / (midleY - topY);

		let stepY = 0;
		let curX1 = topX;
		let curX2 = topX;

		let left = 0;
		let right = 0;

		for(let y = topY;y < midleY;y++)
		{
			left = Math.min(curX1,curX2)
			right = Math.max(curX1,curX2);
			for(let x = left;x < right;x++)
			{
				drawPixel(Math.round(x),Math.round(y),r,g,b,a);
			}
			curX1 += step1;
			curX2 += step2;
			stepY++;
		}

		curX1 = midleX;
		curX2 = p4X;
		step1 = (bottomX - midleX) / (bottomY - midleY);
		step2 = (bottomX - p4X) / (bottomY - midleY);

		for(let y = midleY;y < bottomY;y++)
		{
			left = Math.min(curX1,curX2)
			right = Math.max(curX1,curX2);
			for(let x = left;x < right;x++)
			{
					drawPixel(Math.round(x),Math.round(y),r,g,b,a);
			}
			curX1 += step1;
			curX2 += step2;
			stepY++;
		}
	}


//ОТРИСОВКА ПРЯМОЙ ЛИНИИ
	function drawLine(x1,y1,x2,y2,r,g,b,a)
	{
		const delX = x1 - x2;
		const delY = y1 - y2;

		const minX = Math.min(x1,x2);
		const maxX = Math.max(x1,x2);

		const minY = Math.min(y1,y2);
		const maxY = Math.max(y1,y2);
		
		let finalY = 0;
		let finalX = 0;

		for(let x = minX;x < maxX;x++)
		{
			for(let y = minY;y < maxY;y++)
			{
				finalY = delY/delX * (x - x1) + y1;
				finalX = x;
				if((x1 > x && x2 < x) || (x1 < x && x2 > x))
					drawPixel(finalX,finalY,r,g,b,a);
			}
		}
	}

//ОБНУЛЯЕМ ПИКСЕЛИ
	function clearPixels()
	{
		pixels.fill(0);
	}

//МЕТОД ИЗМЕНЕНИЯ КООРДИНАТ ЭНТИТИ
	function moveEntity(id,moveX,moveY)
	{
		for(let ent = 0;ent < entity.length;ent += lengthEntity)
		{
			if (entity[ent + idNum] === id)
			{
				entity[ent + xNum] += moveX;
				entity[ent + yNum] += moveY;
				break;
			}
		}
	}


//ИИ ДЛЯ ЭНТИТИ ДВИЖЕНИЕ НА ЧЕЛА, ДВИГАЮТСЯ ВСЕ С КЛАССОМ АТТАКЕР
	function moveAttacker()
	{
		const playerX = entity[xNum];
		const playerY = entity[yNum];
		for(let ent = 0;ent < entity.length;ent += lengthEntity)
		{
			if (entity[ent + classNum] === "attacker")
			{
				const x = playerX - entity[ent + xNum];
				const y = playerY - entity[ent + yNum];
				const speed = entity[ent + speedNum]
				const hyp = Math.hypot(x,y);
				if (hyp > speed)
				{
					entity[ent + xNum] += x / hyp * speed + (Math.random() - 0.5) * 2;
					entity[ent + yNum] += y / hyp * speed + (Math.random() - 0.5) * 2;
				}
			}
		}
	}


//МЕТОД ОТРИСОВКИ - ПОСЛЕДНИЙ
	function render()
	{
		ctx.putImageData(imageData,0,0);
	}

setSize();

//МЕТОД ДВИЖЕНИЯ
	function movePlayer()
	{
		let moveX = 0;
		let moveY = 0;
		if(keyDown['KeyW']) moveY -= entity[speedNum];
		if(keyDown['KeyS']) moveY += entity[speedNum];
		if(keyDown['KeyA']) moveX -= entity[speedNum];
		if(keyDown['KeyD']) moveX += entity[speedNum];

		if(moveX !== 0 || moveY !== 0)
		{
			entity[xNum] += moveX;
			entity[yNum] += moveY;
		}
	}

//МЕТОД ОТРИСОВКИ ТЕКСТУРЫ
	function drawTexture(x,y,texture,scale,rotate)
	{
		const sizeX = textures[texture][0];
		const sizeY = textures[texture][1];
		offsetX = (sizeX * scale) / 2;
		offsetY = (sizeY * scale) / 2;
		const halfDiag = Math.ceil(Math.hypot(sizeX * scale, sizeY * scale) / 2);
		const minX = x - halfDiag;
		const maxX = x + halfDiag ;
		const minY = y - halfDiag;
		const maxY = y + halfDiag;


		const rad = -rotate * Math.PI / 180;
		const sin = Math.sin(rad);
		const cos = Math.cos(rad);

		for(let xNow = minX;xNow < maxX;xNow++)
		{
			for(let yNow = minY;yNow < maxY;yNow++)
			{
				const dx = xNow - x;
				const dy = yNow - y;

				const rY = dx * sin + dy * cos;
				const rX = dx * cos - dy * sin;

				const texY = Math.floor((rY + offsetY) / scale);
				const texX = Math.floor((rX + offsetX) / scale);
				if (texX < 0 || texX >= sizeX || texY < 0 || texY >= sizeY) continue;
				const i = (texY * textures[texture][0] + texX) * 4;
				drawPixel(xNow,yNow,textures[texture][i + 2], textures[texture][i + 3], textures[texture][i + 4], textures[texture][i + 5]);
			}
		}
	}

//МЕТОД ОТРИСОВКИ СУЩНОСТЕЙ
	function drawEntity()
	{
		let xEnt = 0;
		let yEnt = 0;
		let modelEnt = -1;
		let layerEnt = -1;
		for(let layer = 0;layer < 8;layer++)
		{
			for(let ent = 0;ent < entity.length;ent += lengthEntity)
			{
				if(entity[ent + layerNum] !== layer)continue;

				if(
					Math.abs(xEnt - entity[ent + xNum]) < 7 && 
					Math.abs(yEnt - entity[ent + yNum]) < 7 && 
					modelEnt === entity[ent + modelNum] &&
					entity[idNum] !== entity[ent + idNum] &&
					entity[ent + layerNum] === layerEnt
				)continue; 

				xEnt = entity[ent + 1];
				yEnt = entity[ent + 2];
				modelEnt = entity[ent + modelNum];
				layerEnt = entity[ent + layerNum];



				if(entity[ent + textureNum] === -1)
				{
					for(let model = 0;model < models[entity[ent + modelNum]].length;model+=6)
					{
						const color = getRGBA(entity[ent + colorNum]);
						const x = entity[ent + xNum];
						const y = entity[ent + yNum];
						const modelUse = models[entity[ent + modelNum]];
						const r = color[0];
						const g = color[1];
						const b = color[2];
						const a = color[3];
						drawPolygon(
							x + modelUse[model], 
							y + modelUse[model + 1], 
							x + modelUse[model + 2], 
							y + modelUse[model + 3], 
							x + modelUse[model + 4], 
							y + modelUse[model + 5],
							r,
							g,
							b,
							a);
					}
				} else {
					drawTexture(
						xEnt, 
						yEnt, 
						entity[ent + textureNum],
						entity[ent + scaleNum],
						entity[ent + rotateNum])
				}
			}
		}
	}

//ДОБАВЛЕНИЕ СУЩНОСТИ НУ СПАВН
	function spawnEntity(id,x,y,hp,model,color,texture,scale,rotate,layer,clas,speed)
	{
		entity.push(id,x,y,hp,model,color,texture,scale,rotate,layer,clas,speed);
	}
for(let i = 1;i < 1000;i++)
{
	spawnEntity("mob",Math.random() * width,Math.random() * height,100,0,0,1,3,0,2,"attacker",Math.random() * 4 + 1);
}

function loop()
{

		clearPixels();
		movePlayer(keyDown);
		drawEntity();
		moveAttacker();
		render();	
		requestAnimationFrame(loop);

}


loop();




// ВСЕ ЕВЕНТ ЛИСТЕНЕРЫ
document.addEventListener('keydown',(e) => {
	keyDown[e.code] = true;
});


document.addEventListener('keyup', (e) => {
	keyDown[e.code] = false;
});

window.addEventListener('blur',() => {
	keyDown = {};
});