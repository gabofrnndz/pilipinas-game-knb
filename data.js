// Subject|Question|Answer/alternates|Wrong choice  (old K to 12 subjects)
const QUESTIONS=`Science|Organelle where photosynthesis takes place|Chloroplast|Mitochondrion
Science|Process by which liquid water becomes vapor|Evaporation|Condensation
Science|Layer of the Earth directly below the crust|Mantle|Outer core
Science|Force that opposes motion between touching surfaces|Friction|Gravity
Science|Blood vessels that carry blood away from the heart|Arteries/Artery|Veins
Science|Type of cell division that produces gametes|Meiosis|Mitosis
Science|SI unit of force|Newton|Joule
Science|Organ that filters blood to form urine|Kidney/Kidneys|Liver
Earth and Life Science|Rock formed from cooled magma or lava|Igneous|Sedimentary
Earth and Life Science|Instrument that records earthquake waves|Seismograph/Seismometer|Barometer
Mathematics|Longest side of a right triangle|Hypotenuse|Adjacent side
Mathematics|Polygon with eight sides|Octagon|Heptagon
Mathematics|Value that appears most often in a data set|Mode|Median
Mathematics|Distance around a circle|Circumference|Diameter
General Mathematics|Set of all possible input values of a function|Domain|Range
General Mathematics|Function that reverses another function|Inverse/Inverse function|Composite function
General Mathematics|Interest computed only on the principal|Simple interest|Compound interest
General Mathematics|Statement that is true in every case in logic|Tautology|Contradiction
Araling Panlipunan|First president of the Philippine Commonwealth|Quezon/Manuel Quezon|Osmena
Araling Panlipunan|Basic political unit in the Philippines|Barangay|Municipality
Araling Panlipunan|System where Spaniards were granted charge of lands and people|Encomienda|Polo y servicio
Araling Panlipunan|Trade between Manila and Acapulco|Galleon trade|Tobacco monopoly
Araling Panlipunan|Secret society founded by Andres Bonifacio|Katipunan|La Liga Filipina
Araling Panlipunan|Branch of government that interprets the laws|Judiciary/Judicial|Legislature
Araling Panlipunan|General rise in the prices of goods over time|Inflation|Deflation
Filipino|Salitang naglalarawan sa pangngalan o panghalip|Pang-uri|Pang-abay
Filipino|Salitang nagsasaad ng kilos|Pandiwa|Pangngalan
Filipino|Paghahambing gamit ang tulad ng o parang|Simili/Pagtutulad|Metapora
Filipino|Epikong Ilokano tungkol sa isang bayaning may tandang|Biag ni Lam-ang/Lam-ang|Hudhud
Filipino|May-akda ng Florante at Laura|Balagtas|Rizal
English|Word that replaces a noun|Pronoun|Preposition
English|Figure of speech that gives human traits to things|Personification|Hyperbole
English|Repetition of initial consonant sounds|Alliteration|Assonance
English|Part of a story where the conflict reaches its peak|Climax|Exposition
Oral Communication|Person who receives and interprets a message|Receiver|Sender
Oral Communication|Anything that interferes with a message|Noise/Barrier|Feedback
Oral Communication|Speech delivered with little or no preparation|Impromptu|Manuscript
Oral Communication|Response of the listener to the speaker|Feedback|Channel
MAPEH|Speed of a piece of music|Tempo|Timbre
MAPEH|Loudness or softness in music|Dynamics|Texture
MAPEH|Visayan dance that uses bamboo poles|Tinikling|Carinosa
MAPEH|Painting style that uses small dots of color|Pointillism|Cubism
MAPEH|Ability of muscles to move a joint through full range|Flexibility|Agility
TLE|Cable end connector commonly used for Ethernet|RJ45/RJ-45|RJ11
TLE|Tool used to attach a connector to a network cable|Crimping tool/Crimper|Punch down tool
Computer Systems Servicing|Main circuit board of a computer|Motherboard|Video card
Computer Systems Servicing|Firmware that starts a computer before the operating system|BIOS|Driver
Computer Systems Servicing|Volatile main memory of a computer|RAM|ROM
ESP|Ability to understand and share the feelings of another|Empathy|Apathy
ESP|Inner sense that judges actions as right or wrong|Conscience/Konsensiya|Instinct`;
const LISTS={
"Science: chemical elements":"aluminum,argon,arsenic,barium,boron,bromine,calcium,carbon,chlorine,cobalt,copper,fluorine,gold,helium,hydrogen,iodine,iron,krypton,lead,lithium,magnesium,manganese,mercury,neon,nickel,nitrogen,oxygen,phosphorus,platinum,potassium,radium,silicon,silver,sodium,sulfur,tin,titanium,tungsten,uranium,vanadium,xenon,zinc",
"Science: parts of the body":"arm,ankle,artery,back,brain,bladder,cheek,chin,colon,diaphragm,ear,elbow,esophagus,eye,finger,femur,foot,gallbladder,hand,heart,hip,intestine,jaw,knee,kidney,leg,liver,lung,mouth,neck,nose,pancreas,pelvis,rib,skull,spleen,stomach,thumb,tibia,tongue,trachea,vein,wrist",
"Science: animals":"ant,bat,bear,cat,carabao,cow,dog,duck,deer,eagle,elephant,frog,fox,goat,gecko,horse,hen,iguana,jellyfish,kangaroo,lion,lizard,monkey,mouse,maya,owl,octopus,pig,python,rabbit,rat,snake,shark,tiger,tarsier,turtle,whale,wolf,zebra",
"AP: Philippine provinces":"abra,aklan,albay,antique,apayao,aurora,basilan,bataan,batangas,benguet,biliran,bohol,bulacan,cagayan,capiz,cavite,cebu,davao de oro,guimaras,ifugao,iloilo,isabela,kalinga,laguna,leyte,marinduque,masbate,mindoro occidental,negros occidental,nueva ecija,palawan,pampanga,pangasinan,quezon,quirino,rizal,romblon,samar,sorsogon,sulu,tarlac,zambales",
"AP: Asian countries":"afghanistan,armenia,bahrain,bangladesh,bhutan,brunei,cambodia,china,georgia,india,indonesia,iran,iraq,israel,japan,jordan,kazakhstan,kuwait,laos,lebanon,malaysia,maldives,mongolia,myanmar,nepal,oman,pakistan,philippines,qatar,singapore,syria,thailand,turkmenistan,vietnam,yemen",
"Mathematics: terms":"addend,algebra,angle,area,arc,base,binomial,chord,circle,coefficient,constant,decimal,diameter,dividend,equation,exponent,factor,function,fraction,graph,hexagon,hypotenuse,integer,inverse,line,logarithm,mean,median,mode,multiple,numerator,octagon,parabola,percent,polygon,product,quotient,radius,ratio,sine,slope,sum,tangent,triangle,variable,vector,vertex,volume",
"MAPEH: music and sports":"accent,alto,arnis,athletics,badminton,banduria,baseball,basketball,bass,beat,boxing,chess,chord,drum,dynamics,flute,football,gitara,gymnastics,harmony,harp,kulintang,kudyapi,melody,note,pitch,piano,rest,rhythm,rondalla,softball,soprano,sipa,swimming,taekwondo,tempo,tenor,texture,timbre,tennis,violin,volleyball",
"TLE and CSS: computer terms":"adapter,antivirus,backup,bios,browser,cable,cache,chipset,client,crimper,cursor,driver,desktop,ethernet,firewall,firmware,folder,gateway,hardware,heatsink,hub,internet,keyboard,kernel,lan,laptop,memory,modem,monitor,motherboard,mouse,network,port,processor,printer,ram,rom,router,scanner,server,software,switch,topology,virus,wan"};
