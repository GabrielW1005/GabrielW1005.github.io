// Original explanations aligned with the 19 uploaded Glencoe/McGraw-Hill science lessons.
// Source PDFs are not distributed with the game. Reference diagrams are simplified models.
export const SCIENCE_CHAPTERS = [
 {
  "id": "cell-cycle",
  "title": "The Cell Cycle and Cell Division",
  "group": "Cells and development",
  "source": {
   "file": "32.pdf",
   "title": "The Cell Cycle and Cell Division"
  },
  "intro": "A growing animal becomes larger mainly by producing more cells. Cells also divide to replace worn-out cells and repair tissues.",
  "concepts": [
   {
    "term": "Cell cycle",
    "definition": "The ordered sequence of growth, DNA copying, and division in a cell.",
    "connection": "Nimble growth and healing represent many cell cycles, rather than one cell enlarging forever."
   },
   {
    "term": "Interphase",
    "definition": "The part of the cell cycle when the cell grows, copies its DNA, and prepares to divide.",
    "connection": ""
   },
   {
    "term": "G1, S, and G2",
    "definition": "Three parts of interphase: growth, DNA synthesis, and preparation for division.",
    "connection": ""
   },
   {
    "term": "Chromatin",
    "definition": "DNA and associated proteins in a less condensed form inside the nucleus.",
    "connection": ""
   },
   {
    "term": "Sister chromatids",
    "definition": "The two DNA copies of one duplicated chromosome, joined until they separate.",
    "connection": ""
   },
   {
    "term": "Centromere",
    "definition": "The chromosome region where sister chromatids remain joined and spindle attachments form.",
    "connection": ""
   },
   {
    "term": "Mitosis",
    "definition": "Division of a eukaryotic cell nucleus that usually preserves its chromosome number.",
    "connection": "Body growth uses mitosis, not meiosis."
   },
   {
    "term": "Prophase",
    "definition": "The mitosis stage when chromosomes condense and the division spindle forms.",
    "connection": ""
   },
   {
    "term": "Metaphase",
    "definition": "The mitosis stage when duplicated chromosomes line up near the cell’s middle.",
    "connection": ""
   },
   {
    "term": "Anaphase",
    "definition": "The mitosis stage when sister chromatids separate toward opposite poles.",
    "connection": ""
   },
   {
    "term": "Telophase",
    "definition": "The mitosis stage when new nuclei form around the separated chromosomes.",
    "connection": ""
   },
   {
    "term": "Cytokinesis",
    "definition": "Division of the cytoplasm to form separate daughter cells.",
    "connection": ""
   },
   {
    "term": "Daughter cells",
    "definition": "The new cells produced when a parent cell divides; mitotic daughters normally have matching DNA except new mutations.",
    "connection": ""
   },
   {
    "term": "Cleavage furrow and cell plate",
    "definition": "Animal cells pinch inward at a furrow; plant cells build a plate that becomes a new dividing wall.",
    "connection": ""
   },
   {
    "term": "Organelle",
    "definition": "A specialized cell structure; organelles and cell contents must be distributed during division.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "cell-cycle",
   "title": "The Cell Cycle and Cell Division",
   "phases": [
    "Interphase",
    "Prophase",
    "Metaphase",
    "Anaphase",
    "Telophase",
    "Cytokinesis"
   ],
   "caption": "Follow a body cell with two example chromosomes. DNA is copied before division; the two daughter cells keep the same chromosome number."
  },
  "observations": [
   "Compare a baby and an adult: the larger body contains more cells.",
   "After an injury, repairing tissue requires nutrients and cell division."
  ],
  "modelNote": "The diagram has only two example chromosomes. Real species have their own chromosome numbers; cells do not all divide at the same rate."
 },
 {
  "id": "organization",
  "title": "Levels of Organization",
  "group": "Cells and development",
  "source": {
   "file": "38.pdf",
   "title": "Levels of Organization"
  },
  "intro": "Cells specialize and cooperate. A working body connects cells, tissues, organs, and organ systems.",
  "concepts": [
   {
    "term": "Cell",
    "definition": "The smallest unit that carries out the basic processes of life.",
    "connection": ""
   },
   {
    "term": "Unicellular organism",
    "definition": "An organism consisting of one cell that performs all necessary life functions.",
    "connection": ""
   },
   {
    "term": "Multicellular organism",
    "definition": "An organism made of many cells that usually specialize and work together.",
    "connection": "Every animal in the habitat represents a multicellular organism."
   },
   {
    "term": "Prokaryotic cell",
    "definition": "A cell without a membrane-bound nucleus, such as a bacterial cell.",
    "connection": ""
   },
   {
    "term": "Eukaryotic cell",
    "definition": "A cell with a membrane-bound nucleus and other membrane-bound organelles.",
    "connection": "Animal, plant, and fungal cells are eukaryotic."
   },
   {
    "term": "Cell differentiation",
    "definition": "The process by which cells become specialized types, partly by using different sets of genes.",
    "connection": ""
   },
   {
    "term": "Stem cell",
    "definition": "An unspecialized animal cell able to divide and produce certain specialized cell types.",
    "connection": ""
   },
   {
    "term": "Meristem",
    "definition": "A region of a plant containing cells that keep dividing and can produce new plant tissues.",
    "connection": "Plant regrowth represents production of new cells, not the creation of food from nothing."
   },
   {
    "term": "Tissue",
    "definition": "A group of similar cells working together on a task.",
    "connection": ""
   },
   {
    "term": "Organ",
    "definition": "A body structure containing different tissues that work together on a particular function.",
    "connection": ""
   },
   {
    "term": "Organ system",
    "definition": "A group of organs that cooperate in a set of functions.",
    "connection": "Food, water, movement, and oxygen transport depend on interacting systems."
   },
   {
    "term": "Organism",
    "definition": "An individual living thing.",
    "connection": ""
   },
   {
    "term": "Animal tissues",
    "definition": "Muscle, nervous, epithelial, and connective tissues carry out movement, signaling, covering, and support.",
    "connection": ""
   },
   {
    "term": "Plant tissues",
    "definition": "Dermal tissue covers; vascular tissue transports; ground tissue carries out functions such as storage and photosynthesis.",
    "connection": ""
   },
   {
    "term": "Root and shoot systems",
    "definition": "The root system anchors and absorbs; the shoot system includes stems, leaves, flowers, and other aboveground organs.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "organization",
   "title": "Levels of Organization",
   "phases": [
    "Cell",
    "Tissue",
    "Organ",
    "Organ system",
    "Organism"
   ],
   "caption": "A muscle cell belongs to muscle tissue; the tissue helps form a heart; the heart belongs to the circulatory system of an organism."
  },
  "observations": [
   "A hunter needs muscle movement, nerve signals, digestion, and circulation together.",
   "A leaf is a plant organ; its cells use light energy in photosynthesis."
  ],
  "modelNote": "The body-system overlays explain biological functions. The game tracks simplified whole-animal resources rather than simulating every cell."
 },
 {
  "id": "meiosis",
  "title": "Sexual Reproduction and Meiosis",
  "group": "Reproduction and inheritance",
  "source": {
   "file": "62 (1).pdf",
   "title": "Sexual Reproduction and Meiosis"
  },
  "intro": "Sexual reproduction combines genetic information from two sex cells. Meiosis makes cells with half the usual chromosome number.",
  "concepts": [
   {
    "term": "Sexual reproduction",
    "definition": "Production of offspring through the combination of genetic information from sex cells.",
    "connection": "Pairing Nimbles uses one allele from each parent for each modeled trait."
   },
   {
    "term": "Gamete",
    "definition": "A haploid sex cell, such as an egg or sperm.",
    "connection": ""
   },
   {
    "term": "Egg",
    "definition": "A female gamete; it usually contributes a large share of the zygote’s cytoplasm and stored materials.",
    "connection": ""
   },
   {
    "term": "Sperm",
    "definition": "A male gamete that carries genetic information; many animal sperm swim using a flagellum.",
    "connection": ""
   },
   {
    "term": "Fertilization",
    "definition": "The joining of egg and sperm that combines their genetic information.",
    "connection": ""
   },
   {
    "term": "Zygote",
    "definition": "The first cell of a new organism formed by fertilization.",
    "connection": ""
   },
   {
    "term": "Diploid",
    "definition": "Having two chromosome sets, usually one set inherited from each parent.",
    "connection": ""
   },
   {
    "term": "Haploid",
    "definition": "Having one chromosome set, or one chromosome from each homologous pair.",
    "connection": ""
   },
   {
    "term": "Homologous chromosomes",
    "definition": "A pair of chromosomes carrying corresponding genes, though their alleles can differ.",
    "connection": ""
   },
   {
    "term": "Meiosis",
    "definition": "Two cell divisions following one DNA-copying stage that reduce chromosome number and can produce four haploid products.",
    "connection": ""
   },
   {
    "term": "Meiosis I",
    "definition": "The division in which homologous chromosomes separate.",
    "connection": ""
   },
   {
    "term": "Meiosis II",
    "definition": "The division in which sister chromatids separate; DNA is not copied again between meiosis I and II.",
    "connection": ""
   },
   {
    "term": "Crossing over",
    "definition": "Exchange of DNA between homologous chromosomes during meiosis, creating new allele combinations.",
    "connection": ""
   },
   {
    "term": "Independent assortment",
    "definition": "The sorting of homologous chromosome pairs independently during meiosis.",
    "connection": ""
   },
   {
    "term": "Genetic variation",
    "definition": "Inherited differences among individuals, generated by processes including mutation and sexual recombination.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "meiosis",
   "title": "Sexual Reproduction and Meiosis",
   "phases": [
    "Diploid parent",
    "DNA copied",
    "Meiosis I",
    "Meiosis II",
    "Fertilization"
   ],
   "caption": "With two example homologous pairs, meiosis separates homologs first and sister chromatids second; fertilization restores paired chromosomes."
  },
  "observations": [
   "Parents can produce siblings with different combinations of alleles.",
   "A shared parental average is an expectation across many offspring, not a guarantee for every baby."
  ],
  "modelNote": "The diagram is a simplified general meiosis model. Egg production in many animals yields one large functional egg and smaller polar bodies. Nimbles have simplified additive traits; not all real traits follow that model."
 },
 {
  "id": "asexual",
  "title": "Asexual Reproduction",
  "group": "Reproduction and inheritance",
  "source": {
   "file": "69 (1).pdf",
   "title": "Asexual Reproduction"
  },
  "intro": "Asexual reproduction produces offspring from one parent without the fusion of gametes. It can be fast, but usually creates less genetic variety.",
  "concepts": [
   {
    "term": "Asexual reproduction",
    "definition": "Production of offspring from one parent without gamete fusion.",
    "connection": "Nimble budding is an unlockable fictional ability."
   },
   {
    "term": "Fission",
    "definition": "A cell splits into two organisms after copying its genetic material; prokaryotes use binary fission.",
    "connection": ""
   },
   {
    "term": "Mitotic cell division",
    "definition": "Mitosis and cytokinesis can form new individuals in some unicellular eukaryotes.",
    "connection": ""
   },
   {
    "term": "Budding",
    "definition": "A new individual grows as an outgrowth of its parent and may later separate.",
    "connection": "The budding animation copies the parent’s modeled alleles, with a chance of mutation."
   },
   {
    "term": "Regeneration",
    "definition": "Regrowth of lost parts; it is reproduction only when a separate new individual forms.",
    "connection": ""
   },
   {
    "term": "Vegetative reproduction",
    "definition": "Asexual reproduction in which a new plant grows from a vegetative part such as a stem, root, or leaf.",
    "connection": ""
   },
   {
    "term": "Cloning",
    "definition": "Producing a genetically very similar copy of a cell or organism.",
    "connection": ""
   },
   {
    "term": "Tissue culture",
    "definition": "Growing cells or tissues under controlled laboratory conditions; plant tissue culture can produce clones.",
    "connection": ""
   },
   {
    "term": "Mutation in a clone",
    "definition": "A new DNA change can introduce variation even when offspring have only one genetic parent.",
    "connection": ""
   },
   {
    "term": "Genetic diversity",
    "definition": "The variety of inherited genetic information in a population; low diversity can increase shared vulnerability to change.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "asexual",
   "title": "Asexual Reproduction",
   "phases": [
    "Fission",
    "Budding",
    "Regeneration",
    "Vegetative reproduction",
    "Cloning"
   ],
   "caption": "Compare a splitting cell, an attached bud, a fragment that becomes a whole individual, a plant runner, and a laboratory clone."
  },
  "observations": [
   "A clone does not need a mate, but still needs enough food and water to reproduce.",
   "Repairing a damaged limb alone does not count as a new organism."
  ],
  "modelNote": "Real rabbits, monkeys, and birds do not gain budding by spending research points. The Nimble ability is a labeled fictional example; binary fission is not mitosis."
 },
 {
  "id": "mendel",
  "title": "Mendel and His Peas",
  "group": "Reproduction and inheritance",
  "source": {
   "file": "25.pdf",
   "title": "Mendel and His Peas"
  },
  "intro": "Gregor Mendel used controlled pea-plant crosses and large numbers of offspring to identify patterns in inheritance.",
  "concepts": [
   {
    "term": "Heredity",
    "definition": "The passing of genetic information and traits from parents to offspring.",
    "connection": ""
   },
   {
    "term": "Genetics",
    "definition": "The study of heredity and inherited variation.",
    "connection": ""
   },
   {
    "term": "Gregor Mendel",
    "definition": "The scientist and friar whose pea-plant crosses helped reveal basic inheritance patterns.",
    "connection": ""
   },
   {
    "term": "True-breeding",
    "definition": "Producing the same form of a particular inherited trait over generations when self-pollinated under the model studied.",
    "connection": ""
   },
   {
    "term": "Self-pollination",
    "definition": "Transfer of pollen to a flower on the same plant.",
    "connection": ""
   },
   {
    "term": "Cross-pollination",
    "definition": "Transfer of pollen between different plants of the same species.",
    "connection": "Habitat pollinators visit flowers, while the diagram explains genetic crosses."
   },
   {
    "term": "Hybrid",
    "definition": "Offspring of genetically different parents; in a single-gene model, a hybrid often has two different alleles.",
    "connection": ""
   },
   {
    "term": "Dominant allele",
    "definition": "An allele expressed in the heterozygote under complete dominance; dominant does not mean stronger, better, or more common.",
    "connection": ""
   },
   {
    "term": "Recessive allele",
    "definition": "An allele whose effect is masked by a dominant allele in a heterozygote under complete dominance.",
    "connection": ""
   },
   {
    "term": "P, F1, and F2 generations",
    "definition": "The parental generation, its first offspring generation, and the offspring of those offspring.",
    "connection": ""
   },
   {
    "term": "Segregation",
    "definition": "The separation of paired alleles as gametes form.",
    "connection": ""
   },
   {
    "term": "3:1 phenotype ratio",
    "definition": "An expected result of crossing two heterozygotes for one completely dominant trait; chance can change small-family results.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "mendel",
   "title": "Mendel and His Peas",
   "phases": [
    "True-breeding parents",
    "First generation",
    "Hybrid cross",
    "Second generation"
   ],
   "caption": "A purple-flowered PP plant crossed with a white-flowered pp plant produces Pp offspring. A Pp × Pp cross predicts a 3:1 phenotype ratio under complete dominance."
  },
  "observations": [
   "Manual pairing is selective breeding: you choose which individuals contribute genes.",
   "Use many offspring to compare a predicted ratio with observed variation."
  ],
  "modelNote": "The pea example is a complete-dominance teaching model. Nimble body traits use additive allele levels. Human earlobes, dimples, and many other familiar traits are not reliable single-gene classroom tests."
 },
 {
  "id": "inheritance",
  "title": "Understanding Inheritance",
  "group": "Reproduction and inheritance",
  "source": {
   "file": "30.pdf",
   "title": "Understanding Inheritance"
  },
  "intro": "Genes, alleles, and environments help explain why offspring resemble their parents but are not exact copies.",
  "concepts": [
   {
    "term": "Gene",
    "definition": "A DNA sequence with instructions for a functional product, often a protein; genes can influence traits.",
    "connection": ""
   },
   {
    "term": "Allele",
    "definition": "One version of a gene.",
    "connection": ""
   },
   {
    "term": "Genotype",
    "definition": "An organism’s genetic makeup, or its allele combination for a specified gene.",
    "connection": "The inspector displays paired modeled alleles."
   },
   {
    "term": "Phenotype",
    "definition": "An observable characteristic produced by genotype interacting with the environment.",
    "connection": "Body size, fur, color, and activity are visible game phenotypes."
   },
   {
    "term": "Homozygous",
    "definition": "Having two identical alleles at a specified gene.",
    "connection": ""
   },
   {
    "term": "Heterozygous",
    "definition": "Having two different alleles at a specified gene.",
    "connection": ""
   },
   {
    "term": "Punnett square",
    "definition": "A diagram of possible gamete combinations used to predict offspring genotypes and probabilities.",
    "connection": ""
   },
   {
    "term": "Probability",
    "definition": "The chance that a particular outcome will occur; it does not prescribe the result of one birth.",
    "connection": ""
   },
   {
    "term": "Pedigree",
    "definition": "A family diagram used to trace a trait through related individuals.",
    "connection": ""
   },
   {
    "term": "Incomplete dominance",
    "definition": "An inheritance pattern in which the heterozygote has an intermediate phenotype.",
    "connection": ""
   },
   {
    "term": "Codominance",
    "definition": "An inheritance pattern in which both alleles have distinguishable effects in a heterozygote.",
    "connection": ""
   },
   {
    "term": "Multiple alleles",
    "definition": "More than two versions of a gene exist in a population, although a diploid individual usually carries two.",
    "connection": ""
   },
   {
    "term": "Polygenic inheritance",
    "definition": "Many genes contribute to a trait, often producing a wide range of phenotypes.",
    "connection": ""
   },
   {
    "term": "Environmental influence",
    "definition": "Conditions such as nutrition, temperature, and light can affect how traits are expressed.",
    "connection": "Poor nutrition limits growth even when a Nimble inherits a large adult size."
   },
   {
    "term": "ABO blood groups",
    "definition": "A human example involving multiple alleles; A and B are codominant with each other in the usual model.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "inheritance",
   "title": "Understanding Inheritance",
   "phases": [
    "Genotype",
    "Punnett square",
    "Phenotype",
    "Complex inheritance"
   ],
   "caption": "A Punnett square lists possible allele combinations. The offspring’s expressed phenotype also depends on the inheritance pattern and environment."
  },
  "observations": [
   "Inspect the genotype beside visible traits instead of assuming appearance reveals every allele.",
   "Size differences reflect age, inherited adult potential, and nutritional condition."
  ],
  "modelNote": "Nimble traits are intentionally simplified. A mean of parental trait levels predicts an average across offspring, not a guaranteed blend or a universal rule of inheritance."
 },
 {
  "id": "dna",
  "title": "DNA and Genetics",
  "group": "Reproduction and inheritance",
  "source": {
   "file": "39.pdf",
   "title": "DNA and Genetics"
  },
  "intro": "DNA stores information. Cells copy that information and use selected genes to make RNA and proteins. Changes to DNA can affect traits.",
  "concepts": [
   {
    "term": "DNA",
    "definition": "Deoxyribonucleic acid, the molecule that stores inherited genetic information in cells.",
    "connection": ""
   },
   {
    "term": "Chromosome",
    "definition": "A long DNA molecule packaged with proteins; eukaryotic chromosomes occur in the nucleus.",
    "connection": ""
   },
   {
    "term": "Nucleotide",
    "definition": "A building block containing a sugar, phosphate group, and nitrogenous base.",
    "connection": ""
   },
   {
    "term": "Double helix",
    "definition": "The two-stranded twisted structure of DNA.",
    "connection": ""
   },
   {
    "term": "Base pairing",
    "definition": "In DNA, A pairs with T and C with G; RNA uses U instead of T.",
    "connection": ""
   },
   {
    "term": "Replication",
    "definition": "Copying DNA before cell division, using each original strand as a template.",
    "connection": ""
   },
   {
    "term": "RNA",
    "definition": "Ribonucleic acid; several forms help express genetic information and make proteins.",
    "connection": ""
   },
   {
    "term": "Transcription",
    "definition": "Using a DNA template to make an RNA molecule.",
    "connection": ""
   },
   {
    "term": "Messenger RNA",
    "definition": "An RNA copy that carries a protein-coding message to a ribosome.",
    "connection": ""
   },
   {
    "term": "Ribosome and rRNA",
    "definition": "The cell structure, containing ribosomal RNA and proteins, where translation occurs.",
    "connection": ""
   },
   {
    "term": "Transfer RNA",
    "definition": "An RNA molecule that brings an amino acid and matches its anticodon to an mRNA codon.",
    "connection": ""
   },
   {
    "term": "Translation",
    "definition": "Using the sequence of mRNA codons to assemble an amino-acid chain.",
    "connection": ""
   },
   {
    "term": "Codon",
    "definition": "A group of three mRNA bases that specifies an amino acid or a stop signal.",
    "connection": ""
   },
   {
    "term": "Protein",
    "definition": "A molecule made of amino-acid chains; proteins build structures and carry out many cell functions.",
    "connection": ""
   },
   {
    "term": "Noncoding DNA",
    "definition": "DNA that does not directly encode a protein; some of it regulates genes or makes functional RNA.",
    "connection": ""
   },
   {
    "term": "Mutation",
    "definition": "A change in DNA sequence; its effects can be harmful, helpful, or neutral in a particular environment.",
    "connection": "Wild mutations occur randomly. A research choice is a game intervention, not an animal changing DNA because it needs to."
   },
   {
    "term": "Substitution, insertion, and deletion",
    "definition": "Replacement, addition, or loss of DNA bases; each can affect the message differently.",
    "connection": ""
   },
   {
    "term": "Mutagen",
    "definition": "An agent, such as some radiation or chemicals, that increases mutation rates.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "dna",
   "title": "DNA and Genetics",
   "phases": [
    "DNA structure",
    "Replication",
    "Transcription",
    "Translation",
    "Mutation"
   ],
   "caption": "Read the flow DNA → RNA → protein. Pairing rules and a three-base codon are illustrated without implying that all DNA directly codes for protein."
  },
  "observations": [
   "A mutation can alter a protein, which can alter a structure or body function.",
   "A beneficial change in one climate can carry a cost in another climate."
  ],
  "modelNote": "The game stores alleles, not full DNA sequences. Its directed mutation choices are fictional tools; inherited mutations are not created in response to a goal."
 },
 {
  "id": "animal-diversity",
  "title": "What Defines an Animal?",
  "group": "Animal diversity",
  "source": {
   "file": "61.pdf",
   "title": "What Defines an Animal?"
  },
  "intro": "Animals are multicellular eukaryotes that obtain food from other organisms. Body plans and molecular evidence help scientists classify them.",
  "concepts": [
   {
    "term": "Animal",
    "definition": "A multicellular eukaryotic organism that obtains nutrients from other organisms and lacks the cell walls found in plants and fungi.",
    "connection": ""
   },
   {
    "term": "Collagen",
    "definition": "A structural protein that helps support animal tissues outside cells.",
    "connection": ""
   },
   {
    "term": "Classification",
    "definition": "Organizing organisms using shared characteristics and evidence of evolutionary relationships.",
    "connection": ""
   },
   {
    "term": "Species",
    "definition": "A group of related organisms; many species are defined partly by their ability to interbreed, though this rule has limits.",
    "connection": ""
   },
   {
    "term": "Phylum",
    "definition": "A major classification group below kingdom; animal phyla share important aspects of body organization.",
    "connection": ""
   },
   {
    "term": "Vertebrate",
    "definition": "An animal with a backbone.",
    "connection": "Rabbits, birds, fish, and real mammals in the habitat are vertebrates."
   },
   {
    "term": "Invertebrate",
    "definition": "An animal without a backbone; it may still have an exoskeleton or other internal support.",
    "connection": "Bees, beetles, and butterflies are invertebrates."
   },
   {
    "term": "Symmetry",
    "definition": "A pattern of corresponding body parts around an axis or plane.",
    "connection": ""
   },
   {
    "term": "Bilateral symmetry",
    "definition": "A body plan with a left and right side that are roughly mirror images across one main plane.",
    "connection": ""
   },
   {
    "term": "Radial symmetry",
    "definition": "A body plan arranged around a central axis, often with multiple similar sections.",
    "connection": ""
   },
   {
    "term": "Asymmetry",
    "definition": "A body form without a consistent mirror-image arrangement.",
    "connection": ""
   },
   {
    "term": "Molecular evidence",
    "definition": "Comparisons of DNA, RNA, or proteins that help test relationships among organisms.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "animal-diversity",
   "title": "What Defines an Animal?",
   "phases": [
    "Animal cell",
    "Bilateral symmetry",
    "Radial symmetry",
    "Asymmetry"
   ],
   "caption": "Compare mirror-image left and right halves, body parts around a central axis, and an irregular body form."
  },
  "observations": [
   "Compare the insect body plan with a rabbit’s backbone and limbs.",
   "Fictional animals are marked as fictional rather than assigned an unsupported real species identity."
  ],
  "modelNote": "Not every animal fits a simple silhouette or textbook generalization. Some invertebrates have internal skeletons, and sponges can have different symmetry patterns."
 },
 {
  "id": "invertebrates",
  "title": "Invertebrate Phyla",
  "group": "Animal diversity",
  "source": {
   "file": "64.pdf",
   "title": "Invertebrate Phyla"
  },
  "intro": "Invertebrates include many body plans. A backbone is absent, but support, movement, feeding, and reproduction differ greatly among groups.",
  "concepts": [
   {
    "term": "Porifera",
    "definition": "The sponge phylum; water moves through pores, and these animals lack true tissues and organs.",
    "connection": ""
   },
   {
    "term": "Cnidaria",
    "definition": "The phylum of jellyfish, corals, and relatives; stinging cells help capture food.",
    "connection": ""
   },
   {
    "term": "Platyhelminthes",
    "definition": "The flatworm phylum; members have flattened bodies with bilateral symmetry.",
    "connection": ""
   },
   {
    "term": "Nematoda",
    "definition": "The roundworm phylum; members have unsegmented cylindrical bodies and a cuticle.",
    "connection": ""
   },
   {
    "term": "Mollusca",
    "definition": "The phylum including snails, clams, and squid; bodies usually include a mantle and muscular foot or modified foot.",
    "connection": ""
   },
   {
    "term": "Annelida",
    "definition": "The segmented-worm phylum, including earthworms and leeches.",
    "connection": ""
   },
   {
    "term": "Arthropoda",
    "definition": "The phylum of animals with an exoskeleton, segmented body, and jointed appendages.",
    "connection": "Beetles, bees, butterflies, and grasshoppers are arthropods."
   },
   {
    "term": "Echinodermata",
    "definition": "The phylum of sea stars, sea urchins, and relatives, with a water-vascular system and internal skeletal plates.",
    "connection": ""
   },
   {
    "term": "Appendage",
    "definition": "A structure extending from the body, such as a leg, antenna, or swimming limb.",
    "connection": ""
   },
   {
    "term": "Exoskeleton",
    "definition": "An outer supporting and protective covering; arthropods grow by molting it.",
    "connection": ""
   },
   {
    "term": "Insect",
    "definition": "An arthropod with three main body regions and six legs; adults usually have one antenna pair.",
    "connection": ""
   },
   {
    "term": "Arachnid",
    "definition": "An arthropod such as a spider or scorpion; adults usually have eight legs and lack antennae.",
    "connection": ""
   },
   {
    "term": "Crustacean",
    "definition": "An arthropod such as a crab, shrimp, or lobster, often with two pairs of antennae.",
    "connection": ""
   },
   {
    "term": "Tube foot",
    "definition": "A small fluid-operated structure used by echinoderms in movement, feeding, and attachment.",
    "connection": ""
   },
   {
    "term": "Cuticle",
    "definition": "An outer covering; its composition and function differ among animal groups.",
    "connection": ""
   },
   {
    "term": "Molting",
    "definition": "Shedding an outer covering so an animal can grow.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "invertebrates",
   "title": "Invertebrate Phyla",
   "phases": [
    "Porifera and Cnidaria",
    "Worm phyla",
    "Mollusca and Annelida",
    "Arthropoda",
    "Echinodermata"
   ],
   "caption": "Compare representative body plans rather than treating all small animals as insects."
  },
  "observations": [
   "Look for six legs before labeling an arthropod as an insect.",
   "Pollinators are animals; their role is separate from their classification."
  ],
  "modelNote": "The current habitat does not simulate every phylum. Reference diagrams show representative organisms. Echinoderm adults are usually radial, but their larvae are bilateral."
 },
 {
  "id": "chordates",
  "title": "Phylum Chordata",
  "group": "Animal diversity",
  "source": {
   "file": "69 (2).pdf",
   "title": "Phylum Chordata"
  },
  "intro": "Chordates share developmental structures. Vertebrate groups differ in support, body coverings, gas exchange, and development.",
  "concepts": [
   {
    "term": "Chordate",
    "definition": "An animal with a notochord, dorsal hollow nerve cord, pharyngeal structures, and post-anal tail during some life stage.",
    "connection": ""
   },
   {
    "term": "Notochord",
    "definition": "A flexible supporting rod along the body of a chordate, especially evident during development.",
    "connection": ""
   },
   {
    "term": "Dorsal nerve cord",
    "definition": "A nerve cord along the back; in vertebrates it contributes to the brain and spinal cord.",
    "connection": ""
   },
   {
    "term": "Pharyngeal pouches",
    "definition": "Paired structures near the developing throat; their later functions differ among chordates.",
    "connection": ""
   },
   {
    "term": "Vertebrae",
    "definition": "The bones or cartilaginous elements that form a backbone and protect the spinal cord.",
    "connection": ""
   },
   {
    "term": "Fish",
    "definition": "Aquatic vertebrates generally using gills and fins; jawless, cartilaginous, and bony fishes differ in structure.",
    "connection": ""
   },
   {
    "term": "Cartilage",
    "definition": "A flexible connective tissue forming much or all of some skeletons and parts of others.",
    "connection": ""
   },
   {
    "term": "Amphibian",
    "definition": "A vertebrate such as a frog or salamander; many have aquatic larvae and adults using lungs and skin.",
    "connection": ""
   },
   {
    "term": "Reptile",
    "definition": "A vertebrate such as a snake or crocodilian with lungs and skin bearing keratinized scales.",
    "connection": ""
   },
   {
    "term": "Scale",
    "definition": "A protective plate or surface structure; fish and reptile scales differ in origin and structure.",
    "connection": ""
   },
   {
    "term": "Bird",
    "definition": "A feathered vertebrate; living birds have beaks, lungs, and hard-shelled eggs.",
    "connection": ""
   },
   {
    "term": "Feather",
    "definition": "A characteristic bird structure that can support flight, insulation, and display.",
    "connection": ""
   },
   {
    "term": "Mammal",
    "definition": "A vertebrate with hair at some life stage and mammary glands that provide milk.",
    "connection": ""
   },
   {
    "term": "Mammary gland",
    "definition": "An organ that produces milk to nourish a mammal’s young.",
    "connection": ""
   },
   {
    "term": "Endotherm and ectotherm",
    "definition": "An endotherm relies mainly on metabolic heat; an ectotherm relies more on environmental heat. Both can regulate temperature behaviorally.",
    "connection": ""
   },
   {
    "term": "Tunicate and lancelet",
    "definition": "Examples of chordates that lack vertebral backbones.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "chordates",
   "title": "Phylum Chordata",
   "phases": [
    "Chordate plan",
    "Fish",
    "Amphibians",
    "Reptiles",
    "Birds",
    "Mammals"
   ],
   "caption": "A chordate model shows a notochord, dorsal nerve cord, pharyngeal structures, and post-anal tail at some stage of development."
  },
  "observations": [
   "Frogs change from aquatic larvae toward their adult body plan; birds hatch from eggs.",
   "Fur and feathers affect insulation, while behavior also changes exposure."
  ],
  "modelNote": "Nimbles, thornbacks, gloamhounds, and glowtoads are fictional. Not all chordates are vertebrates; birds are living reptiles in modern evolutionary classification, though the familiar classroom groups remain useful."
 },
 {
  "id": "support-movement",
  "title": "Support, Control, and Movement",
  "group": "Animal body systems",
  "source": {
   "file": "7.pdf",
   "title": "Support, Control, and Movement"
  },
  "intro": "Support structures, muscles, and nervous systems work together to produce movement and responses to the environment.",
  "concepts": [
   {
    "term": "Hydrostatic skeleton",
    "definition": "A support system in which muscles act against fluid in a body compartment.",
    "connection": ""
   },
   {
    "term": "Coelom",
    "definition": "A fluid-filled body cavity completely lined by mesoderm-derived tissue in animals that have one.",
    "connection": ""
   },
   {
    "term": "Endoskeleton",
    "definition": "An internal support framework, such as the bones and cartilage of vertebrates or skeletal elements of echinoderms.",
    "connection": ""
   },
   {
    "term": "Muscle",
    "definition": "Tissue that contracts to generate force for movement and other functions.",
    "connection": ""
   },
   {
    "term": "Nervous system",
    "definition": "The body system that receives information, processes it, and coordinates responses.",
    "connection": "Detection, fleeing, and defensive movements represent stimulus-response behavior."
   },
   {
    "term": "Neuron",
    "definition": "A nerve cell specialized to receive and transmit signals.",
    "connection": ""
   },
   {
    "term": "Nerve net",
    "definition": "A network of neurons, as in many cnidarians, without a single centralized brain.",
    "connection": ""
   },
   {
    "term": "Spinal cord",
    "definition": "The main nerve pathway within a vertebrate’s backbone.",
    "connection": ""
   },
   {
    "term": "Sensory receptor",
    "definition": "A structure that detects a stimulus such as light, pressure, or chemicals.",
    "connection": ""
   },
   {
    "term": "Undulation",
    "definition": "Movement by repeated waves of bending along the body.",
    "connection": "Snakes and fish use visible body waves rather than leg steps."
   },
   {
    "term": "Locomotion",
    "definition": "Movement from one place to another, such as walking, swimming, flying, or jumping.",
    "connection": ""
   },
   {
    "term": "Gliding",
    "definition": "Moving through air without powered wingbeats, usually while losing height.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "support-movement",
   "title": "Support, Control, and Movement",
   "phases": [
    "Hydrostatic skeleton",
    "Exoskeleton",
    "Endoskeleton",
    "Nerve signal",
    "Movement"
   ],
   "caption": "Compare fluid support in a worm, an outer skeleton in an insect, and an inner skeleton in a vertebrate."
  },
  "observations": [
   "Compare a rabbit’s hind-leg push with a snake’s body wave.",
   "A large body can produce force but requires more food and changes acceleration."
  ],
  "modelNote": "Animations show recognizable movement patterns. They do not simulate every bone, joint, neuron, or muscle fiber."
 },
 {
  "id": "gas-circulation",
  "title": "Circulation and Gas Exchange",
  "group": "Animal body systems",
  "source": {
   "file": "13.pdf",
   "title": "Circulation and Gas Exchange"
  },
  "intro": "Cells need oxygen and nutrients, and they must remove wastes. Gas-exchange surfaces and circulation help move materials.",
  "concepts": [
   {
    "term": "Diffusion",
    "definition": "Net movement of particles from higher to lower concentration due to random particle motion.",
    "connection": ""
   },
   {
    "term": "Gas exchange",
    "definition": "Movement of oxygen and carbon dioxide between an organism and its surroundings.",
    "connection": ""
   },
   {
    "term": "Gills",
    "definition": "Thin structures with large surface area that exchange gases with water.",
    "connection": "Fish depend on aquatic conditions; gills do not extract the oxygen atoms from water molecules."
   },
   {
    "term": "Lungs",
    "definition": "Internal gas-exchange organs that take in air.",
    "connection": ""
   },
   {
    "term": "Spiracle",
    "definition": "An opening connected to an insect’s air-tube system.",
    "connection": ""
   },
   {
    "term": "Tracheal tubes",
    "definition": "Branching air passages that deliver gases close to insect tissues; insect blood usually does not transport most oxygen.",
    "connection": ""
   },
   {
    "term": "Book lungs",
    "definition": "Stacked thin gas-exchange surfaces found in many arachnids.",
    "connection": ""
   },
   {
    "term": "Open circulatory system",
    "definition": "A system in which circulating fluid leaves vessels and bathes tissues in body spaces.",
    "connection": ""
   },
   {
    "term": "Closed circulatory system",
    "definition": "A system in which blood circulates through a continuous network of vessels.",
    "connection": ""
   },
   {
    "term": "Capillary",
    "definition": "A very small vessel with thin walls that allow exchange between blood and surrounding tissues.",
    "connection": ""
   },
   {
    "term": "Heart",
    "definition": "A muscular pump that moves blood or other circulatory fluid.",
    "connection": ""
   },
   {
    "term": "Heart chamber",
    "definition": "A compartment of a heart; fish usually have two main chambers, amphibians three, birds and mammals four.",
    "connection": ""
   },
   {
    "term": "Cellular respiration",
    "definition": "Cell processes that release usable chemical energy from food molecules; aerobic respiration uses oxygen and produces carbon dioxide and water.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "gas-circulation",
   "title": "Circulation and Gas Exchange",
   "phases": [
    "Diffusion",
    "Gas-exchange surfaces",
    "Open circulation",
    "Closed circulation",
    "Heart chambers"
   ],
   "caption": "Oxygen diffuses across a suitable surface. In a closed system, circulating blood stays in vessels; in an open system, fluid enters spaces around organs."
  },
  "observations": [
   "Running increases energy demand and the need to deliver oxygen to working tissue.",
   "An insect’s open circulation does not mean its oxygen must travel slowly through blood."
  ],
  "modelNote": "The game does not track oxygen molecules or heartbeats individually. Crocodilians have four-chambered hearts; many other reptiles have three main chambers with partial separation."
 },
 {
  "id": "digestion",
  "title": "Digestion and Excretion",
  "group": "Animal body systems",
  "source": {
   "file": "21.pdf",
   "title": "Digestion and Excretion"
  },
  "intro": "Food contains materials and chemical energy. Digestion and absorption make nutrients available to cells; excretion removes metabolic wastes.",
  "concepts": [
   {
    "term": "Nutrient",
    "definition": "A substance an organism needs for energy, growth, repair, or regulation.",
    "connection": ""
   },
   {
    "term": "Digestion",
    "definition": "Breaking food into smaller molecules that can be absorbed and used.",
    "connection": "Food stock is finite; eating transfers resources from a source to an animal."
   },
   {
    "term": "Mechanical digestion",
    "definition": "Physical breakdown of food, for example by chewing or a gizzard.",
    "connection": ""
   },
   {
    "term": "Chemical digestion",
    "definition": "Breakdown of food molecules through chemical reactions, often helped by enzymes.",
    "connection": ""
   },
   {
    "term": "Absorption",
    "definition": "Movement of digested nutrients across a surface into body fluids or cells.",
    "connection": ""
   },
   {
    "term": "Enzyme",
    "definition": "A biological catalyst that speeds a chemical reaction without being used up by it.",
    "connection": ""
   },
   {
    "term": "Incisor, canine, and molar",
    "definition": "Tooth types commonly used for cutting, gripping or tearing, and grinding; their forms vary with diet.",
    "connection": ""
   },
   {
    "term": "Herbivore",
    "definition": "An animal whose diet is mainly plant material.",
    "connection": "Herbivore Nimbles obtain food from the game’s plant and fungal sources, not from meat."
   },
   {
    "term": "Carnivore",
    "definition": "An animal that eats other animals.",
    "connection": "Carnivore Nimbles must catch eligible prey; a large target can defend itself."
   },
   {
    "term": "Omnivore",
    "definition": "An animal that eats both plant and animal foods.",
    "connection": "Flexible food choices come with lower specialist feeding efficiency in this game."
   },
   {
    "term": "Filter feeding",
    "definition": "Straining small food particles or organisms from surrounding water.",
    "connection": ""
   },
   {
    "term": "Baleen",
    "definition": "Keratin plates in baleen whales that help strain food from water.",
    "connection": ""
   },
   {
    "term": "Crop",
    "definition": "An enlarged digestive region used for temporary food storage in some animals.",
    "connection": ""
   },
   {
    "term": "Gizzard",
    "definition": "A muscular digestive organ that mechanically grinds food in animals such as birds.",
    "connection": ""
   },
   {
    "term": "Excretion",
    "definition": "Removal of wastes produced by metabolism, such as carbon dioxide and nitrogenous wastes.",
    "connection": ""
   },
   {
    "term": "Kidney",
    "definition": "An organ that helps regulate body water, salts, and dissolved wastes.",
    "connection": ""
   },
   {
    "term": "Ammonia, urea, and uric acid",
    "definition": "Nitrogenous wastes with different toxicity and water requirements; many aquatic animals release ammonia, mammals mainly urea, and birds mainly uric acid.",
    "connection": ""
   },
   {
    "term": "Egestion",
    "definition": "Removal of undigested material as feces; this differs from removal of metabolic waste.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "digestion",
   "title": "Digestion and Excretion",
   "phases": [
    "Feeding structures",
    "Digestion",
    "Absorption",
    "Transport",
    "Excretion"
   ],
   "caption": "Food is broken into smaller molecules, nutrients cross a digestive surface, and body systems use or remove materials."
  },
  "observations": [
   "A bigger adult needs more total food; a hungry animal may grow slowly or stop reproducing.",
   "Water use affects survival and the removal of dissolved wastes."
  ],
  "modelNote": "A food-energy meter summarizes many processes. Most bony fish release much nitrogenous waste across gills; kidneys also regulate salts and water. Edible fictional fungi are grouped with plant foods for game controls, although fungi are a separate kingdom."
 },
 {
  "id": "behavior",
  "title": "Types of Behavior",
  "group": "Behavior and survival",
  "source": {
   "file": "53.pdf",
   "title": "Types of Behavior"
  },
  "intro": "A behavior is a response to conditions inside or outside an organism. Responses can help keep internal conditions within useful limits.",
  "concepts": [
   {
    "term": "Behavior",
    "definition": "An organism’s actions or responses to its environment or other organisms.",
    "connection": ""
   },
   {
    "term": "Stimulus",
    "definition": "A detectable change that can cause a response; it may be internal or external.",
    "connection": "Hunger is internal; a nearby predator or heat wave is external."
   },
   {
    "term": "Response",
    "definition": "A change in activity or physiology caused by a stimulus.",
    "connection": ""
   },
   {
    "term": "Homeostasis",
    "definition": "Regulation that keeps internal conditions within ranges compatible with life.",
    "connection": "Drinking, seeking shelter, and reduced activity help manage resource and temperature stress."
   },
   {
    "term": "Fight-or-flight response",
    "definition": "A coordinated response that prepares an animal to confront or escape a threat.",
    "connection": "Nimbles may flee, defend, dash, or use an unlocked ability."
   },
   {
    "term": "Innate behavior",
    "definition": "A behavior that develops largely through inherited biological organization rather than specific learning.",
    "connection": ""
   },
   {
    "term": "Reflex",
    "definition": "A rapid, relatively automatic response mediated by a simple neural pathway.",
    "connection": ""
   },
   {
    "term": "Instinct",
    "definition": "A term for a complex behavior pattern that has a strong inherited component.",
    "connection": ""
   },
   {
    "term": "Migration",
    "definition": "Regular movement between locations, often related to seasons, food, or reproduction.",
    "connection": ""
   },
   {
    "term": "Hibernation",
    "definition": "A prolonged seasonal state with strongly reduced metabolism and body activity in some animals.",
    "connection": ""
   },
   {
    "term": "Estivation",
    "definition": "A period of reduced activity or dormancy during hot or dry conditions.",
    "connection": ""
   },
   {
    "term": "Learned behavior",
    "definition": "A relatively lasting change in behavior resulting from experience.",
    "connection": ""
   },
   {
    "term": "Imprinting",
    "definition": "Learning during a sensitive period that can establish attachment or recognition.",
    "connection": ""
   },
   {
    "term": "Trial-and-error learning",
    "definition": "Learning by trying actions and retaining those that lead to successful outcomes.",
    "connection": ""
   },
   {
    "term": "Conditioning",
    "definition": "Learning an association between stimuli or between a behavior and its consequences.",
    "connection": ""
   },
   {
    "term": "Cognitive behavior",
    "definition": "Behavior involving information processing such as memory, problem solving, or planning.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "behavior",
   "title": "Types of Behavior",
   "phases": [
    "Stimulus",
    "Detection",
    "Response",
    "Homeostasis",
    "Learning"
   ],
   "caption": "An internal hunger signal or an external predator changes an animal’s response. Learned behavior differs from inherited responses."
  },
  "observations": [
   "A hungry animal seeks food, while a threatened animal may interrupt feeding and flee.",
   "Watch temperature and hydration together rather than treating every idle animal as stuck."
  ],
  "modelNote": "Most habitat AI represents rule-based responses. The reference diagrams explain learning, migration, and dormancy without claiming every one is simulated in every species."
 },
 {
  "id": "communication",
  "title": "Interacting with Others",
  "group": "Behavior and survival",
  "source": {
   "file": "82.pdf",
   "title": "Interacting with Others"
  },
  "intro": "Animals can influence one another using sound, light, chemicals, and body movements. Social behavior can affect survival and reproduction.",
  "concepts": [
   {
    "term": "Communication",
    "definition": "Transfer of information from a sender that affects a receiver’s behavior.",
    "connection": ""
   },
   {
    "term": "Bioluminescence",
    "definition": "Light produced by chemical reactions inside a living organism.",
    "connection": "The glowtoad is a fictional luminous animal; its flash is visible during activity."
   },
   {
    "term": "Pheromone",
    "definition": "A chemical signal that affects other individuals of the same species.",
    "connection": ""
   },
   {
    "term": "Society",
    "definition": "A group of animals of one species that live and interact in an organized way.",
    "connection": ""
   },
   {
    "term": "Dominance hierarchy",
    "definition": "A pattern of social relationships in which some individuals have priority over others in certain interactions.",
    "connection": ""
   },
   {
    "term": "Submission",
    "definition": "Behavior that reduces conflict by signaling that an individual yields in an interaction.",
    "connection": ""
   },
   {
    "term": "Territory",
    "definition": "An area an animal or group occupies and may defend for resources, mates, or offspring.",
    "connection": ""
   },
   {
    "term": "Aggression",
    "definition": "Behavior directed at challenging, threatening, or displacing another individual.",
    "connection": ""
   },
   {
    "term": "Courtship",
    "definition": "Behavior associated with attracting, assessing, or accepting a mate.",
    "connection": "During natural courtship a male displays. His colors and ornaments help determine whether a female accepts him. A player can also request a pairing."
   },
   {
    "term": "Alarm signal",
    "definition": "A signal that can warn others of danger.",
    "connection": "The Nimble alarm call shows expanding sound rings and can briefly repel nearby hunters."
   },
   {
    "term": "Mate choice",
    "definition": "Acceptance or rejection of a potential mate based on conditions and characteristics.",
    "connection": "A colorful male that stands out against the habitat may attract a mate. The female’s condition also affects her response."
   }
  ],
  "diagram": {
   "id": "communication",
   "title": "Interacting with Others",
   "phases": [
    "Sound",
    "Light",
    "Chemical signal",
    "Body language",
    "Courtship"
   ],
   "caption": "Signals can warn of danger, locate a mate, or influence another member of a group."
  },
  "observations": [
   "Manual mating requests and automatic courtship both still depend on viable adults and resources.",
   "A predator defense display and a mating display have different functions."
  ],
  "modelNote": "The game simplifies animal social organization. A player breeding order represents artificial selection; animals do not make conscious plans to evolve a desired trait."
 },
 {
  "id": "development",
  "title": "Animal Reproduction and Development",
  "group": "Cells and development",
  "source": {
   "file": "89.pdf",
   "title": "Animal Reproduction and Development"
  },
  "intro": "After fertilization, repeated cell division and differentiation produce an embryo. Species develop through different life cycles.",
  "concepts": [
   {
    "term": "Reproduction",
    "definition": "The production of new organisms.",
    "connection": ""
   },
   {
    "term": "Testis",
    "definition": "A reproductive organ that produces sperm; testes is the plural form.",
    "connection": ""
   },
   {
    "term": "Ovary",
    "definition": "A reproductive organ that produces egg cells; ovaries is the plural form.",
    "connection": ""
   },
   {
    "term": "Internal fertilization",
    "definition": "Fertilization that occurs inside an animal’s body.",
    "connection": ""
   },
   {
    "term": "External fertilization",
    "definition": "Fertilization outside the body, commonly in water.",
    "connection": ""
   },
   {
    "term": "Embryo",
    "definition": "An early developing organism after the zygote begins dividing and organizing.",
    "connection": ""
   },
   {
    "term": "Gestation",
    "definition": "The period of development inside a parent’s body between fertilization and birth.",
    "connection": ""
   },
   {
    "term": "Egg development",
    "definition": "Development supported by materials such as yolk inside an egg; the egg’s covering helps protect the embryo.",
    "connection": ""
   },
   {
    "term": "Larva",
    "definition": "An immature stage whose body form differs substantially from the adult.",
    "connection": ""
   },
   {
    "term": "Pupa",
    "definition": "The transitional stage between larva and adult in insects with complete metamorphosis.",
    "connection": ""
   },
   {
    "term": "Metamorphosis",
    "definition": "A major change of body form during development.",
    "connection": "A tadpole has a different shape from an adult frog; it is not simply a tiny adult."
   },
   {
    "term": "Complete metamorphosis",
    "definition": "An insect life cycle with egg, larva, pupa, and adult stages, as in butterflies and beetles.",
    "connection": ""
   },
   {
    "term": "Incomplete metamorphosis",
    "definition": "An insect life cycle with egg, nymph, and adult stages, as in grasshoppers.",
    "connection": ""
   },
   {
    "term": "Nymph",
    "definition": "An immature insect in incomplete metamorphosis, usually resembling a smaller wingless adult.",
    "connection": ""
   },
   {
    "term": "Juvenile and adolescent",
    "definition": "Immature growth stages before reproductive adulthood; these names do not imply identical development in every species.",
    "connection": ""
   },
   {
    "term": "Adult",
    "definition": "A mature life stage; reproductive readiness also depends on condition and timing.",
    "connection": ""
   },
   {
    "term": "Sexual dimorphism",
    "definition": "Typical physical differences between males and females of the same species, apart from their reproductive organs.",
    "connection": "Either Nimble parent can pass on display alleles. In this fictional species, only males grow the ornaments as they mature."
   },
   {
    "term": "Reproductive cycle",
    "definition": "A recurring pattern of reproductive changes or activity, often influenced by seasons and resources.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "development",
   "title": "Animal Reproduction and Development",
   "phases": [
    "Fertilization",
    "Embryo",
    "Larva or newborn",
    "Juvenile",
    "Adult"
   ],
   "caption": "Follow a frog’s egg → tadpole → froglet → adult sequence, and compare it with gradual growth in a mammal."
  },
  "observations": [
   "Babies begin small; nutrition and age shape their growth toward inherited adult potential.",
   "An adult may still wait for water, food, recovery, or a fertile period before breeding."
  ],
  "modelNote": "Game seconds are compressed life-cycle time, not literal ages in seconds. Newborns, larvae, and adults use species-appropriate labels; not all species have a pupa or gestation inside a parent."
 },
 {
  "id": "fossils",
  "title": "Fossil Evidence of Evolution",
  "group": "Evolution and evidence",
  "source": {
   "file": "66.pdf",
   "title": "Fossil Evidence of Evolution"
  },
  "intro": "Fossils preserve evidence of earlier life. Their structures and positions in rocks help scientists reconstruct change through deep time.",
  "concepts": [
   {
    "term": "Fossil",
    "definition": "Preserved remains, impressions, or other evidence of past organisms.",
    "connection": ""
   },
   {
    "term": "Fossil record",
    "definition": "The total body of known fossil evidence and its geological context; the record is incomplete.",
    "connection": ""
   },
   {
    "term": "Mineralization",
    "definition": "Fossil preservation in which minerals fill or replace parts of an organism’s remains.",
    "connection": ""
   },
   {
    "term": "Carbonization",
    "definition": "Preservation in which compression leaves a carbon-rich film.",
    "connection": ""
   },
   {
    "term": "Mold",
    "definition": "An impression or cavity left when an organism or its remains are removed.",
    "connection": ""
   },
   {
    "term": "Cast",
    "definition": "A three-dimensional copy formed when material fills a mold and hardens.",
    "connection": ""
   },
   {
    "term": "Trace fossil",
    "definition": "Preserved evidence of activity, such as a footprint, burrow, or trackway.",
    "connection": ""
   },
   {
    "term": "Original material",
    "definition": "Rare preserved tissues or remains, such as an organism in amber or ice.",
    "connection": ""
   },
   {
    "term": "Relative-age dating",
    "definition": "Determining whether something is older or younger than another object or layer.",
    "connection": ""
   },
   {
    "term": "Absolute-age dating",
    "definition": "Estimating a numerical age, often using radioactive decay in suitable materials.",
    "connection": ""
   },
   {
    "term": "Isotope",
    "definition": "An atom of an element with a particular number of neutrons.",
    "connection": ""
   },
   {
    "term": "Radioactive decay",
    "definition": "Change of an unstable isotope into other nuclei at a characteristic statistical rate.",
    "connection": ""
   },
   {
    "term": "Half-life",
    "definition": "The time in which half the radioactive parent atoms in a large sample are expected to decay.",
    "connection": ""
   },
   {
    "term": "Geologic time scale",
    "definition": "A framework dividing Earth’s history into units such as eons, eras, periods, and epochs.",
    "connection": ""
   },
   {
    "term": "Eon and era",
    "definition": "Large divisions of geologic time; an eon contains eras, and intervals need not have equal lengths.",
    "connection": ""
   },
   {
    "term": "Biological evolution",
    "definition": "Inherited change in populations across generations.",
    "connection": ""
   },
   {
    "term": "Extinction",
    "definition": "The loss of the last living member of a species.",
    "connection": ""
   },
   {
    "term": "Mass extinction",
    "definition": "A geologically short interval with an unusually large loss of species across many groups.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "fossils",
   "title": "Fossil Evidence of Evolution",
   "phases": [
    "Burial",
    "Mold and cast",
    "Fossil types",
    "Relative age",
    "Radiometric age"
   ],
   "caption": "Fossilization takes geological time. Undisturbed lower rock layers are generally older; isotope decay can help estimate suitable rock ages."
  },
  "observations": [
   "A fallen animal is not instantly a fossil; a record of remains is evidence for later investigation.",
   "Loss of wildlife from one region is local disappearance, not necessarily global species extinction."
  ],
  "modelNote": "The illustrated rock sequence is a reference model of deep time. Real fossils do not form in minutes, and radiometric methods usually date suitable associated materials rather than every fossil directly."
 },
 {
  "id": "selection",
  "title": "Theory of Evolution by Natural Selection",
  "group": "Evolution and evidence",
  "source": {
   "file": "68.pdf",
   "title": "Theory of Evolution by Natural Selection"
  },
  "intro": "Inherited variation and unequal reproductive success can change a population over generations. Which traits help depends on the environment.",
  "concepts": [
   {
    "term": "Naturalist",
    "definition": "A person who studies organisms and their environments through observation.",
    "connection": ""
   },
   {
    "term": "Charles Darwin",
    "definition": "A naturalist who developed a well-supported explanation of evolution through natural selection.",
    "connection": ""
   },
   {
    "term": "Variation",
    "definition": "Differences among individuals of a population.",
    "connection": "Wild offspring inherit varied traits and may gain random mutations."
   },
   {
    "term": "Natural selection",
    "definition": "A process in which inherited differences affect survival and reproduction, changing populations across generations.",
    "connection": "Food, temperature, predation, and reproduction create selection pressures."
   },
   {
    "term": "Adaptation",
    "definition": "An inherited feature that increases reproductive success in a particular environment, or the evolutionary process producing such features.",
    "connection": ""
   },
   {
    "term": "Structural adaptation",
    "definition": "A physical feature affecting survival or reproduction, such as fur, spines, or body shape.",
    "connection": ""
   },
   {
    "term": "Behavioral adaptation",
    "definition": "An inherited behavioral feature affecting survival or reproduction.",
    "connection": ""
   },
   {
    "term": "Functional adaptation",
    "definition": "A physiological or biochemical feature affecting survival or reproduction, such as temperature regulation or venom production.",
    "connection": ""
   },
   {
    "term": "Camouflage",
    "definition": "Features that reduce detection by matching or disrupting appearance against the surroundings.",
    "connection": "Compare the same coat in two habitats. A coat that blends with the background can make a Nimble harder for a predator to spot. Watch how a coat that matches the ground reduces the distance at which a predator can spot its prey. A brief fade signals hiding. The fictional Chameleon ability changes visible color temporarily without changing inherited genes."
   },
   {
    "term": "Mimicry",
    "definition": "Resemblance to another organism or signal that influences an observer’s response.",
    "connection": ""
   },
   {
    "term": "Selective breeding",
    "definition": "Human choice of parents to increase desired inherited characteristics.",
    "connection": ""
   },
   {
    "term": "Artificial selection",
    "definition": "Selection caused by human breeding choices rather than only environmental differences.",
    "connection": "Manual mate choices are artificial selection; directed mutation purchases are a separate fictional intervention."
   },
   {
    "term": "Common ancestor",
    "definition": "An ancestral population from which two or more descendant lineages arose.",
    "connection": ""
   },
   {
    "term": "Selection pressure",
    "definition": "An environmental factor that affects relative survival or reproductive success.",
    "connection": ""
   },
   {
    "term": "Fitness",
    "definition": "Relative contribution of inherited information to later generations; it is not simply strength or size.",
    "connection": ""
   },
   {
    "term": "Tradeoff",
    "definition": "A benefit paired with a cost or limitation.",
    "connection": "A larger body can hunt larger prey but needs more food and may accelerate more slowly."
   }
  ],
  "diagram": {
   "id": "selection",
   "title": "Theory of Evolution by Natural Selection",
   "phases": [
    "Variation",
    "Competition",
    "Differential survival",
    "Reproduction",
    "Population change"
   ],
   "caption": "Individuals vary before a challenge. Survivors can leave different numbers of offspring, changing trait frequencies over generations."
  },
  "observations": [
   "A baby grows during its life; a population evolves across generations.",
   "Changing size can change food-web roles without turning a rabbit into a different species in one generation."
  ],
  "modelNote": "Mutations do not occur because an organism needs them. Selection has no goal, and evolution is a branching process rather than a ladder toward perfection."
 },
 {
  "id": "evidence",
  "title": "Biological Evidence of Evolution",
  "group": "Evolution and evidence",
  "source": {
   "file": "72.pdf",
   "title": "Biological Evidence of Evolution"
  },
  "intro": "Fossils, anatomy, development, and molecular comparisons provide independent evidence about shared ancestry.",
  "concepts": [
   {
    "term": "Comparative anatomy",
    "definition": "Study of similarities and differences in organisms' body structures.",
    "connection": ""
   },
   {
    "term": "Homologous structure",
    "definition": "A structure inherited from a common ancestor, even if its current function differs.",
    "connection": "A mammal forelimb can be used for running, swimming, or flying."
   },
   {
    "term": "Analogous structure",
    "definition": "A feature with a similar function that evolved independently in the groups being compared.",
    "connection": "Bird wings and insect wings support flight but have different structural origins."
   },
   {
    "term": "Vestigial structure",
    "definition": "A reduced feature inherited from ancestors that has lost much or all of its original function; it may retain other functions.",
    "connection": ""
   },
   {
    "term": "Embryology",
    "definition": "Study of development from early embryonic stages; developmental similarities can provide evidence of ancestry.",
    "connection": ""
   },
   {
    "term": "Divergence",
    "definition": "The accumulation of differences between descendant lineages after they split from a shared ancestor.",
    "connection": ""
   },
   {
    "term": "Molecular biology",
    "definition": "Study of biological processes involving molecules such as DNA, RNA, and proteins.",
    "connection": ""
   },
   {
    "term": "Sequence comparison",
    "definition": "Comparing DNA or protein sequences to test hypotheses about relationships.",
    "connection": ""
   },
   {
    "term": "Molecular clock",
    "definition": "A model using rates of molecular change to estimate divergence times, with calibration and uncertainty.",
    "connection": ""
   },
   {
    "term": "Phylogeny",
    "definition": "An evidence-based hypothesis of evolutionary relationships among organisms.",
    "connection": ""
   },
   {
    "term": "Cladogram",
    "definition": "A branching diagram showing hypothesized relationships; branch tips are not a ranking from primitive to advanced.",
    "connection": ""
   },
   {
    "term": "Transitional fossil",
    "definition": "A fossil with a combination of features useful for understanding evolutionary changes between related groups.",
    "connection": ""
   }
  ],
  "diagram": {
   "id": "evidence",
   "title": "Biological Evidence of Evolution",
   "phases": [
    "Comparative anatomy",
    "Homologous structures",
    "Analogous structures",
    "Vestigial structures",
    "Embryology",
    "Molecular evidence"
   ],
   "caption": "A branching family model represents common ancestry. Similar function alone does not prove close relatedness."
  },
  "observations": [
   "Compare bird and insect wings: the same function can arise from different structures.",
   "Shared traits and DNA support a branching ancestry, not a straight chain of living species."
  ],
  "modelNote": "Nimble lineages show within-game inheritance. The game does not establish real evolutionary relationships between its fictional creatures and named real species."
 }
];


// Core habitat vocabulary connects the source lessons to the living food web.
const ecologicalConnections=[
 ['Population','Individuals of one species living in the same area at the same time.','The colony is one Nimble population within the habitat.'],
 ['Habitat','The place where an organism lives and obtains the resources and conditions it needs.','A suitable habitat must supply more than food: water, shelter, and climate matter.'],
 ['Ecosystem','A community of organisms interacting with one another and with the nonliving environment.','Animals, plants, water, temperature, and weather affect each other.'],
 ['Food chain','A simplified sequence showing transfer of food energy from one organism to another.','A plant can feed an insect, which can be eaten by a bird.'],
 ['Food web','A network of interconnected feeding relationships.','An animal can be both a consumer of prey and prey for another hunter.'],
 ['Producer','An organism that makes organic food from inorganic materials using light or chemical energy.','Habitat plants represent photosynthetic producers; fungi are not producers.'],
 ['Consumer','An organism that obtains nutrients and chemical energy by eating organisms or their products.','Herbivores, carnivores, and omnivores are consumers.'],
 ['Decomposer','An organism, such as many fungi or bacteria, that breaks down dead organic matter and returns materials to the environment.','The fungi reference explains recycling; the game summarizes rather than simulates every decomposer.'],
 ['Predation','An interaction in which a predator captures and feeds on a prey organism.','Predator and prey describe a relationship, not a fixed size ranking or permanent species identity.'],
 ['Competition','An interaction in which organisms use the same limited resource, reducing its availability to others.','Crowding can strip food and water supplies and reduce successful breeding.'],
 ['Carrying capacity','The population size an environment can support over time under its current conditions.','Ecological carrying capacity changes with food, weather, and habitat; the technical unit cap is a separate performance limit.'],
 ['Pollination','Transfer of pollen to a receptive reproductive part of a flower, enabling fertilization in seed plants.','Bees and butterflies visit flowers; the game represents their contribution with a limited regrowth benefit.'],
 ['Metabolism','The combined chemical reactions that build, maintain, and power an organism.','Larger bodies and costly adaptations use more total food energy; stored food is not limitless.'],
 ['Sexual selection','A form of natural selection in which inherited differences affect success in attracting or competing for mates.','A male Nimble with a conspicuous display may attract more mates, yet a predator may also spot him from farther away.']
];
SCIENCE_CHAPTERS.find(chapter=>chapter.id==='selection').concepts.push(...ecologicalConnections.map(([term,definition,connection])=>({term,definition,connection})));

export const SCIENCE_TERMS=SCIENCE_CHAPTERS.flatMap(chapter=>chapter.concepts.map((concept,index)=>({...concept,id:chapter.id+'-'+index,chapterId:chapter.id,chapterTitle:chapter.title})));
const chapterById=new Map(SCIENCE_CHAPTERS.map(chapter=>[chapter.id,chapter]));
export function scienceChapter(id){return chapterById.get(id)||SCIENCE_CHAPTERS[0];}
const mammals=new Set(['fox','wolf','rabbit','monkey','deer','boar','tiger']);
const birds=new Set(['hawk','songbird','parrot','owl']);
const insects=new Set(['beetle','grasshopper','butterfly','bee']);
const fictional=new Set(['nimble','thornback','gloamhound','glowtoad']);
export function speciesScience(type){
 if(fictional.has(type))return{classification:'Fictional animal',support:'Stylized supporting body structures',gasExchange:'Simplified whole-body oxygen needs',circulation:'Body systems represented by health and condition',development:type==='glowtoad'?'Fictional amphibian-like growth':'Fictional gradual growth',dietStructures:'Inherited feeding and defense adaptations',note:'Its genes and life cycle are teaching models, not a claim about a real species.',chapterIds:['organization','development','selection','inheritance']};
 if(mammals.has(type))return{classification:'Chordata · mammal · vertebrate',support:'Endoskeleton with a backbone',gasExchange:'Lungs',circulation:'Closed circulation · four-chambered heart',development:'Embryo develops inside the parent; newborn grows toward adulthood',dietStructures:type==='rabbit'||type==='deer'?'Cutting and grinding teeth suit plant foods':'Tooth shapes differ with diet',note:'Young mammals receive milk in nature; the habitat summarizes their resource needs.',chapterIds:['chordates','support-movement','gas-circulation','digestion','development']};
 if(birds.has(type))return{classification:'Chordata · bird · vertebrate',support:'Endoskeleton; feathered wings and a beak',gasExchange:'Lungs with an air-sac system',circulation:'Closed circulation · four-chambered heart',development:'Egg → hatchling → juvenile → adult',dietStructures:'Beak collects food; a muscular gizzard helps grind it',note:'Feathers support insulation, display, and, in flying birds, flight.',chapterIds:['chordates','gas-circulation','digestion','development']};
 if(insects.has(type))return{classification:'Arthropoda · insect · invertebrate',support:'Exoskeleton, three main body regions, six legs',gasExchange:'Spiracles and branching tracheal tubes',circulation:'Open circulation; oxygen mainly travels through air tubes',development:type==='grasshopper'?'Egg → nymph → adult':'Egg → larva → pupa → adult',dietStructures:type==='butterfly'?'A coiled proboscis takes nectar':type==='bee'?'Mouthparts collect nectar and pollen':'Specialized chewing mouthparts',note:'A pollinator is a food-web role, not a separate animal classification.',chapterIds:['invertebrates','support-movement','gas-circulation','development']};
 if(type==='fish')return{classification:'Chordata · fish · vertebrate',support:'Endoskeleton, fins, and a tail',gasExchange:'Gills exchange dissolved gases with water',circulation:'Closed circulation · two main heart chambers',development:'Egg → fry → juvenile → adult',dietStructures:'Aquatic feeding structures vary among fish species',note:'This is a generalized fish model rather than one named species.',chapterIds:['chordates','gas-circulation','digestion','development']};
 if(type==='frog')return{classification:'Chordata · amphibian · vertebrate',support:'Endoskeleton; adults use long hind limbs',gasExchange:'Larval gills; most adults use lungs and moist skin',circulation:'Closed circulation · three-chambered adult heart',development:'Egg → tadpole → froglet → adult',dietStructures:'Adults catch animal prey; many tadpoles have a different diet',note:'Frog development changes body form, movement, and habitat use.',chapterIds:['chordates','gas-circulation','development','selection']};
 if(type==='snake'||type==='croc')return{classification:'Chordata · reptile · vertebrate',support:'Endoskeleton with a backbone; protective scales',gasExchange:'Lungs',circulation:type==='croc'?'Closed circulation · four-chambered heart':'Closed circulation · three main heart chambers',development:'Egg or internal development depending on species; young resemble adults',dietStructures:'Teeth and jaws hold animal prey',note:'Snakes move by body waves; crocodilians are especially suited to shoreline hunting.',chapterIds:['chordates','support-movement','gas-circulation','digestion']};
 return{classification:'Animal',support:'Species-specific structures',gasExchange:'Species-specific gas exchange',circulation:'Transport of body materials',development:'Development from young to adult',dietStructures:'Structures suited to food',note:'Use the reference chapters to compare body plans.',chapterIds:['animal-diversity','development']};
}
export function contextualScience(entity,state={}){
 const links=[];if(!entity)return links;
 const add=(chapterId,term,text)=>links.push({chapterId,term,text});
 const type=entity.type||'nimble',age=Number.isFinite(entity.age)?Math.floor(entity.age):0;
 add('development','Growth and development',`Age ${age} in compressed game-time units. Growth changes an individual’s body; evolution changes inherited variation across generations.`);
 if(type==='nimble' && (entity.courtPartner || entity.action==='courting' || entity.action==='considering'))add('selection','Sexual selection','During natural courtship, a noticeable display can increase the chance of being accepted by a mate. Predators may see it too.');
 if(entity.pregnancy)add('meiosis','Embryo development','Developing offspring carry inherited information; repeated mitosis and differentiation build their bodies. For egg-laying species, this represents development toward hatching rather than mammalian pregnancy.');
 if((entity.hydration??100)<40)add('behavior','Homeostasis','Low body water is an internal stimulus. Drinking helps restore useful internal conditions.');
 if((entity.energy??100)<45)add('digestion','Nutrients and energy','Digestion and absorption supply nutrients for metabolism. Low food can reduce activity, growth, and reproductive readiness.');
 else add('digestion','Digestion and metabolism','Food supplies chemical energy and building materials. Body size, movement, growth, and repair all have resource costs.');
 if(entity.action==='fleeing'||entity.action==='defending'||entity.fleeTime>0)add('behavior','Fight-or-flight response','A nearby threat changes behavior before the animal returns to other tasks.');
 if(entity.poisonTime>0)add('selection','Functional adaptation','Venom delivered by an attacker can interfere with a target over time. Poison is a toxin encountered by swallowing, touching, or breathing it.');
 if(entity.alarmTime>0)add('communication','Alarm signal','A sound signal can influence nearby animals, but calling can reveal the sender.');
 if(state.season?.index===3)add('selection','Selection pressure','Cold and scarce seasonal food change which inherited features help survival and reproduction.');
 if(type==='nimble')add('inheritance','Genotype and phenotype','Paired modeled alleles influence adult potential; age and nutrition affect the visible body.');
 if(links.length<6)add('selection','Food-web relationships','A predator can also be prey. Relative body size, defenses, food choices, and competition affect which encounters are viable.');
 return links.slice(0,6);
}
