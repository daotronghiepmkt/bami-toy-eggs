// Noi dung hoc va cac bo do choi
export const SETS = [
  { id: 'cars', name: 'Xe ô tô', color: '#ff5a3c', game: 'race', gname: 'Đường đua phòng khách', toys: ['racecar', 'policecar', 'firetruck', 'bus', 'dumptruck', 'monstertruck', 'taxi', 'ambulance', 'garbagetruck', 'mixer', 'excavator', 'tractor'] },
  { id: 'planes', name: 'Máy bay', color: '#2f9be8', game: 'fly', gname: 'Bay qua vòng mây', toys: ['airplane', 'helicopter', 'biplane', 'jet', 'rocket', 'balloon'] },
  { id: 'animals', name: 'Động vật', color: '#f2a51f', game: 'peek', gname: 'Ú òa trong vườn', toys: ['lion', 'elephant', 'giraffe', 'panda', 'monkey', 'penguin', 'dog', 'cat', 'rabbit', 'tiger', 'zebra', 'crocodile'] },
  { id: 'dinos', name: 'Khủng long', color: '#43b04a', game: 'smash', gname: 'Khủng long húc tháp', toys: ['trex', 'triceratops', 'stegosaurus', 'brachiosaurus', 'ankylosaurus', 'spinosaurus', 'raptor', 'pteranodon', 'parasaurolophus', 'pachycephalosaurus', 'dilophosaurus', 'carnotaurus'] },
];
// id: [tieng Viet, tieng Anh]
export const TOYS = {
  racecar: ['Xe đua', 'race car'], policecar: ['Xe cảnh sát', 'police car'], firetruck: ['Xe cứu hỏa', 'fire truck'], bus: ['Xe buýt', 'bus'], dumptruck: ['Xe ben', 'dump truck'], monstertruck: ['Xe bánh khổng lồ', 'monster truck'],
  taxi: ['Xe tắc xi', 'taxi'], ambulance: ['Xe cứu thương', 'ambulance'], garbagetruck: ['Xe chở rác', 'garbage truck'], mixer: ['Xe trộn bê tông', 'cement mixer'], excavator: ['Xe xúc đất', 'excavator'], tractor: ['Máy cày', 'tractor'],
  airplane: ['Máy bay chở khách', 'airplane'], helicopter: ['Trực thăng', 'helicopter'], biplane: ['Máy bay cánh quạt', 'propeller plane'], jet: ['Máy bay phản lực', 'jet'], rocket: ['Tên lửa', 'rocket'], balloon: ['Khinh khí cầu', 'hot air balloon'],
  lion: ['Sư tử', 'lion'], elephant: ['Voi', 'elephant'], giraffe: ['Hươu cao cổ', 'giraffe'], panda: ['Gấu trúc', 'panda'], monkey: ['Khỉ', 'monkey'], penguin: ['Chim cánh cụt', 'penguin'],
  dog: ['Chó', 'dog'], cat: ['Mèo', 'cat'], rabbit: ['Thỏ', 'rabbit'], tiger: ['Hổ', 'tiger'], zebra: ['Ngựa vằn', 'zebra'], crocodile: ['Cá sấu', 'crocodile'],
  trex: ['Khủng long bạo chúa', 'T-rex'], triceratops: ['Khủng long ba sừng', 'triceratops'], stegosaurus: ['Khủng long phiến sừng', 'stegosaurus'], brachiosaurus: ['Khủng long cổ dài', 'brachiosaurus'], ankylosaurus: ['Khủng long đuôi chùy', 'ankylosaurus'], spinosaurus: ['Khủng long gai', 'spinosaurus'],
  raptor: ['Khủng long săn mồi', 'raptor'], pteranodon: ['Thằn lằn bay', 'pteranodon'], parasaurolophus: ['Khủng long mào dài', 'parasaurolophus'], pachycephalosaurus: ['Khủng long đầu cứng', 'pachycephalosaurus'], dilophosaurus: ['Khủng long hai mào', 'dilophosaurus'], carnotaurus: ['Khủng long sừng bò', 'carnotaurus'],
};
export const THINGS = {
  apple: ['Quả táo', 'apple'], banana: ['Quả chuối', 'banana'], fish: ['Con cá', 'fish'], duck: ['Con vịt', 'duck'], ball: ['Quả bóng', 'ball'], star: ['Ngôi sao', 'star'],
  tree: ['Cái cây', 'tree'], house: ['Ngôi nhà', 'house'], boat: ['Cái thuyền', 'boat'], hat: ['Cái mũ', 'hat'], flower: ['Bông hoa', 'flower'], egg: ['Quả trứng', 'egg'],
};
export const COLORS = { red: ['Màu đỏ', '#e8322e'], blue: ['Màu xanh dương', '#2277e0'], yellow: ['Màu vàng', '#ffcf1f'], green: ['Màu xanh lá', '#3cb043'], orange: ['Màu cam', '#ff8a1f'], pink: ['Màu hồng', '#ff7eb6'], purple: ['Màu tím', '#8a4bd6'], white: ['Màu trắng', '#ffffff'] };
export const SETOF = Object.fromEntries(SETS.flatMap(s => s.toys.map(t => [t, s])));
// Thu tu hoc tieng Anh: moi bai 4 tu, tu quen thuoc va ngan truoc
export const EN_LESSONS = [
  { id: 'fruit', words: ['apple', 'banana', 'fish', 'duck'] }, { id: 'col1', colors: ['red', 'blue', 'yellow', 'green'] }, { id: 'zoo1', words: ['lion', 'elephant', 'monkey', 'panda'] }, { id: 'car1', words: ['bus', 'race car', 'fire truck', 'police car'].map(w => Object.keys(TOYS).find(k => TOYS[k][1] === w)) },
  { id: 'toy1', words: ['ball', 'star', 'egg', 'hat'] }, { id: 'col2', colors: ['orange', 'pink', 'purple', 'white'] }, { id: 'air1', words: ['airplane', 'helicopter', 'rocket', 'balloon'] }, { id: 'home', words: ['house', 'tree', 'boat', 'flower'] },
  { id: 'zoo2', words: ['giraffe', 'penguin', 'duck', 'elephant'] }, { id: 'dino1', words: ['trex', 'triceratops', 'stegosaurus', 'spinosaurus'] }, { id: 'car2', words: ['dumptruck', 'monstertruck', 'jet', 'biplane'] }, { id: 'dino2', words: ['brachiosaurus', 'ankylosaurus', 'trex', 'lion'] },
  { id: 'pets', words: ['dog', 'cat', 'rabbit', 'duck'] }, { id: 'zoo3', words: ['tiger', 'zebra', 'crocodile', 'giraffe'] }, { id: 'car3', words: ['taxi', 'ambulance', 'tractor', 'excavator'] },
];
export const LETTERS = 'a ă â b c d đ e ê g h i k l m n o ô ơ p q r s t u ư v x y'.split(' ');
// Thu tu goi y: chu it net, net thang va net cong truoc
export const LETTER_ORDER = 'o c i l t u ư n m a ă â d đ ô ơ e ê h b v x p q g y k r s'.split(' ');
export const NETS = { dung: 'Nét thẳng đứng', ngang: 'Nét ngang', xienphai: 'Nét xiên phải', xientrai: 'Nét xiên trái', mocxuoi: 'Nét móc xuôi', mocnguoc: 'Nét móc ngược', moc2dau: 'Nét móc hai đầu', conghophai: 'Nét cong hở phải', conghotrai: 'Nét cong hở trái', congkin: 'Nét cong kín', khuyettren: 'Nét khuyết trên' };
// tu vi du de thay chu cai trong tu that
export const LETTER_TOY = { a: 'apple', b: 'balloon', o: 'bus' };
