const fs = require('fs');

let content = fs.readFileSync('src/constants/MockData.ts', 'utf-8');

// Replace types
content = content.replace(/id:\s*string;/g, 'id: string | number;');
content = content.replace(/serviceId:\s*string;/g, 'serviceId: string | number;');

// Map for replacements
const id_map = {
    'c1': '101', 's1a': '1011', 's1b': '1012', 's1c': '1013', 's1d': '1014', 's1e': '1015', 's1f': '1016',
    'c2': '102', 's2a': '1021', 's2b': '1022', 's2c': '1023', 's2h': '1024', 's2i': '1025', 's2j': '1026', 's2e': '1027', 's2f': '1028', 's2g': '1029', 's2l': '1030', 's2m': '1031',
    'c3': '103', 'c3s1': '1031', 'c3s2': '1032', 'c3s3': '1033', 'c3s4': '1034', 'c3s5': '1035',
    'c4': '104', 'c4s1': '1041', 'c4s2': '1042', 'c4s3': '1043', 'c4s4': '1044',
    'c5': '105', 'c5s1': '1051', 'c5s2': '1052', 'c5s3': '1053', 'c5s4': '1054',
    'c6': '106', 'c6s1': '1061', 'c6s2': '1062', 'c6s3': '1063', 'c6s4': '1064', 'c6s5': '1065',
    'c7': '107', 'c7s1': '1071', 'c7s2': '1072', 'c7s3': '1073', 'c7s4': '1074',
    'c8': '108', 'c8s1': '1081', 'c8s2': '1082', 'c8s3': '1083', 'c8s4': '1084',
    'c9': '109', 'c9s1': '1091', 'c9s2': '1092', 'c9s3': '1093', 'c9s4': '1094',
    'c10': '110', 'c10s1': '1101', 'c10s2': '1102', 'c10s3': '1103', 'c10s4': '1104',
    'c12': '112', 'c12s1': '1121', 'c12s2': '1122', 'c12s3': '1123',
    'c13': '113', 'c13s1': '1131', 'c13s2': '1132', 'c13s3': '1133',
    'c14': '114', 'c14s1': '1141', 'c14s2': '1142', 'c14s3': '1143',
    'c15': '115', 'c15s1': '1151', 'c15s2': '1152', 'c15s3': '1153', 'c15s4': '1154',
    'b1': '11', 'b2': '12', 's1': '1', 's6': '6',
    'o1': '21', 'o2': '22', 'o3': '23',
    'a1': '31', 'a2': '32',
    'r1': '41', 'r2': '42',
    'f1': '51', 'f2': '52', 'f3': '53',
    'k1': '1', 'k2': '2', 's1': '1', 's2': '2', 'k10s1': '101'
};

for (const [k, v] of Object.entries(id_map)) {
    content = content.replace(new RegExp(`id:\\s*'${k}'`, 'g'), `id: ${v}`);
    content = content.replace(new RegExp(`id:\\s*'${k}_'`, 'g'), `id: ${v}`);
    content = content.replace(new RegExp(`serviceId:\\s*'${k}'`, 'g'), `serviceId: ${v}`);
}

fs.writeFileSync('src/constants/MockData.ts', content, 'utf-8');
console.log('Done!');
