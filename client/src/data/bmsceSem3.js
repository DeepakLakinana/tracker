/**
 * Pre-loaded BMSCE 2025 Scheme — 3rd Semester CSE subjects and 25 syllabus units.
 * All subjects and units are 100% editable in Academics / Settings for 4th sem.
 */
export function buildBmsceSem3Seed() {
  const nowIso = new Date().toISOString();

  const rawSubjects = [
    {
      clientId: 'sub-26ma3asdms',
      semester: 3,
      code: '26MA3ASDMS',
      name: 'Discrete Mathematics and Statistics',
      credits: 4,
      kind: 'theory',
      units: [
        {
          number: 1,
          title: 'Basic Concept (Graph Theory)',
          hours: 11,
          topicsSummary:
            'Types of graphs, order/size, in/out-degree, Eulerian & Hamiltonian, isomorphic, adjacency & incidence matrices, planar graphs, Euler formula, graph colouring & chromatic polynomials.',
        },
        {
          number: 2,
          title: 'Probability Distributions',
          hours: 10,
          topicsSummary:
            'Discrete & continuous random variables, Poisson & Geometric distributions, Gaussian, Uniform & Gamma distributions.',
        },
        {
          number: 3,
          title: 'Joint Probability and Markov Chain',
          hours: 9,
          topicsSummary:
            'Joint distributions, mathematical expectation, covariance & correlation; stochastic matrices, fixed-point vector, stationary distribution.',
        },
        {
          number: 4,
          title: 'Statistical Inference',
          hours: 9,
          topicsSummary:
            'Hypothesis testing, large sample tests (single mean, difference of means), small sample t-test, paired t-test, F-distribution, Chi-Square goodness of fit.',
        },
        {
          number: 5,
          title: 'Combinatorics',
          hours: 9,
          topicsSummary:
            'Binomial & multinomial theorems, Catalan numbers, principle of inclusion & exclusion, derangements, rook polynomials.',
        },
      ],
    },
    {
      clientId: 'sub-26cs3ipdst',
      semester: 3,
      code: '26CS3IPDST',
      name: 'Data Structures',
      credits: 4,
      kind: 'ipcc',
      units: [
        {
          number: 1,
          title: 'Introduction and Stacks',
          hours: 8,
          topicsSummary:
            'Classification of DS, structures, stack operations, array representation, infix-to-postfix conversion & evaluation, call stack tracing, recursion.',
        },
        {
          number: 2,
          title: 'Queues and Singly Linked Lists',
          hours: 9,
          topicsSummary:
            'Linear, circular, priority & double-ended queues; pointers & dynamic memory allocation; singly linked list insert, delete, search.',
        },
        {
          number: 3,
          title: 'Circular & Doubly Linked Lists',
          hours: 9,
          topicsSummary:
            'Circular & doubly linked list operations; applications of LL: stack/queue implementation, polynomial addition, sparse matrices.',
        },
        {
          number: 4,
          title: 'Trees and Binary Search Trees',
          hours: 8,
          topicsSummary:
            'Tree representations & properties, binary tree traversals (inorder, preorder, postorder), BST operations & implementation.',
        },
        {
          number: 5,
          title: 'Graphs and Hashing Techniques',
          hours: 8,
          topicsSummary:
            'Trees vs graphs, BFS & DFS traversals; hash tables, hash functions, separate chaining, linear/quadratic probing, double, cuckoo & hopscotch hashing.',
        },
      ],
    },
    {
      clientId: 'sub-26cs3ipdbm',
      semester: 3,
      code: '26CS3IPDBM',
      name: 'Database Management Systems',
      credits: 4,
      kind: 'ipcc',
      units: [
        {
          number: 1,
          title: 'Introduction and ER Model',
          hours: 8,
          topicsSummary:
            'DBMS approach, three-schema architecture, data independence, entities, attributes, keys, weak entities, COMPANY ER diagram & ER-to-Relational mapping.',
        },
        {
          number: 2,
          title: 'Relational Model and SQL',
          hours: 9,
          topicsSummary:
            'Constraints, super/candidate/primary/foreign keys; DDL/DML, SELECT, WHERE, ORDER BY, GROUP BY, HAVING, joins, nested queries, triggers & views.',
        },
        {
          number: 3,
          title: 'Relational Algebra and Normalization',
          hours: 9,
          topicsSummary:
            'Selection, projection, set ops, joins, aggregates; functional dependencies, 1NF, 2NF, 3NF, BCNF, 4NF (MVD), 5NF (join dependency).',
        },
        {
          number: 4,
          title: 'Transactions, Concurrency & Recovery',
          hours: 8,
          topicsSummary:
            'ACID properties, recoverability & serializability; two-phase locking (2PL); NO-UNDO/REDO deferred update, immediate update, shadow paging.',
        },
        {
          number: 5,
          title: 'NoSQL, Vector DBs & Trends',
          hours: 8,
          topicsSummary:
            'CAP theorem, document DBs (MongoDB), key-value, wide-column, graph (Neo4j); vector databases vs SQL/NoSQL; cloud DBaaS, in-memory, IoT & AI-assisted DBs.',
        },
      ],
    },
    {
      clientId: 'sub-26cs3pcdlc',
      semester: 3,
      code: '26CS3PCDLC',
      name: 'Digital Logic and Computer Organization',
      credits: 3,
      kind: 'theory',
      units: [
        {
          number: 1,
          title: 'Boolean Simplification & K-Maps',
          hours: 9,
          topicsSummary:
            'Boolean expressions, don’t care conditions, up to 4-variable K-maps (SOP & POS), minimal expressions, Quine-McCluskey method.',
        },
        {
          number: 2,
          title: 'Combinational, Sequential & Counters',
          hours: 9,
          topicsSummary:
            'Comparators, decoders, encoders, MUX; SR/D latches, master-slave JK flip-flop, characteristic equations; ripple & synchronous counters.',
        },
        {
          number: 3,
          title: 'CPU Structure and ISA',
          hours: 8,
          topicsSummary:
            'Functional units, number representation, memory locations & addresses, instruction sequencing, addressing modes.',
        },
        {
          number: 4,
          title: 'Computer Arithmetic',
          hours: 8,
          topicsSummary:
            'Signed add/sub, fast adders, unsigned/signed multiplication, bit-pair recoding, integer division, IEEE floating-point representation & arithmetic.',
        },
        {
          number: 5,
          title: 'Processing Unit and Memory System',
          hours: 8,
          topicsSummary:
            'Instruction fetch & execution steps, hardwired control; RAM/ROM, DMA, memory hierarchy, cache mapping functions.',
        },
      ],
    },
    {
      clientId: 'sub-26cs3pcoop',
      semester: 3,
      code: '26CS3PCOOP',
      name: 'Object Oriented Java Programming',
      credits: 3,
      kind: 'theory',
      units: [
        {
          number: 1,
          title: 'Java Intro, Classes and Methods',
          hours: 8,
          topicsSummary:
            'Bytecode, primitives, casting, 1D arrays; objects, constructors, this, GC; overloading, argument passing, access control, static, final, CLI args.',
        },
        {
          number: 2,
          title: 'Inheritance, Packages and Interfaces',
          hours: 8,
          topicsSummary:
            'super, method overriding, dynamic method dispatch, abstract classes, final with inheritance; packages, default/static/private interface methods.',
        },
        {
          number: 3,
          title: 'Exception and String Handling',
          hours: 8,
          topicsSummary:
            'try/catch/finally, multiple & nested catch, throw/throws, built-in & custom exceptions; String constructors, extraction, comparison & modification.',
        },
        {
          number: 4,
          title: 'Multithreading, I/O & Enums',
          hours: 9,
          topicsSummary:
            'Thread model, multiple threads, isAlive/join, priority, synchronization; File/Buffered streams; enumerations, wrapper classes & autoboxing.',
        },
        {
          number: 5,
          title: 'Generics and Collections',
          hours: 9,
          topicsSummary:
            'Generic classes with 1–2 type parameters; List, Set, Queue, ArrayList, LinkedList, HashSet, TreeSet, HashMap, TreeMap, Iterator.',
        },
      ],
    },
    {
      clientId: 'sub-26cs3plopl',
      semester: 3,
      code: '26CS3PLOPL',
      name: 'Object-Oriented Java Programming Lab',
      credits: 1,
      kind: 'lab',
      units: [],
    },
    {
      clientId: 'sub-26cs3aefsd',
      semester: 3,
      code: '26CS3AEFSD',
      name: 'Full Stack Development (AEC)',
      credits: 1,
      kind: 'aec',
      units: [],
    },
    {
      clientId: 'sub-26ncmc3mm1',
      semester: 3,
      code: '26NCMC3MM1',
      name: 'Multimedia-1',
      credits: 0,
      kind: 'ncmc',
      units: [],
    },
  ];

  const subjects = [];
  const subjectUnits = [];

  for (const s of rawSubjects) {
    subjects.push({
      clientId: s.clientId,
      semester: s.semester,
      code: s.code,
      name: s.name,
      credits: s.credits,
      kind: s.kind,
      examDate: null,
      examNote: '',
      openingPresent: 0,
      openingTotal: 0,
      isActive: true,
      clientUpdatedAt: nowIso,
      deletedAt: null,
    });

    for (const u of s.units) {
      subjectUnits.push({
        clientId: `${s.clientId}-u${u.number}`,
        subjectId: s.clientId,
        number: u.number,
        title: u.title,
        hours: u.hours,
        topicsSummary: u.topicsSummary,
        status: 'not_started',
        confidence: 1,
        recallNotes: '',
        lastReviewedDate: null,
        clientUpdatedAt: nowIso,
        deletedAt: null,
      });
    }
  }

  return { subjects, subjectUnits };
}
