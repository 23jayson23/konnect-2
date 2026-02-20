#!/usr/bin / env sh


const execSync = require('child_process').exec;
const fs = require('fs')
const fse = require('fs-extra')

const existsSync = fs.existsSync

let [program, action, env] = process.argv.splice(2);

if (!program) {
    return console.error('<program> is required.')
}
action = action || 'dev'
env = env || 'dev'
ENCRYPTION_ID = ''
ENCRYPTION_SECRET = ''
API_KEY = ''

const s3 = {
    "konnect-kontrol": {
        url: {
            dev: 'kontrol-konami-dev.koinmobility.com',
            qa: 'kontrol-konami-qa.koinmobility.com',
            uat: ``,
            prod: ``
        },
        dist_id: {
            dev: "EGUFUW1YHHL79",
            qa: "EZON7U310XC2W",
            uat: "",
            prod: ""
        },
        api: {
            dev: "https://konnectapi-konami-dev.koinmobility.com/kontrol",
            qa: "https://konnectapi-konami-qa.koinmobility.com/kontrol",
            uat: "",
            prod: ""
        }[env],
        encryption: {
            ID: "PLeQe0dmm3gc9gnYlvftYy14H5aaCpr3",
            SECRET: "wJRz98PKuKGGeXQA",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "acres": {
        url: {
            dev: 'kontrol-acres-dev.koinmobility.com'
        },
        dist_id: {
            dev: 'E3965NS8RGIGJJ'
        },
        api: {
            dev: 'https://konnectapi-acres-dev.koinmobility.com/kontrol',
        }[env],
        encryption: {
            ID: "PLeQe0dmm3gc9gnYlvftYy14H5aaCpr3",
            SECRET: "wJRz98PKuKGGeXQA",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "ardent": {
        url: {
            dev: 'kontrol-ardent-dev.koinmobility.com',
            qa: 'kontrol-ardent-qa.koinmobility.com',
        },
        dist_id: {
            dev: 'EC9VLV4QSM9VV',
            qa: 'E38YKSZQ6885G'
        },
        api: {
            dev: 'https://konnectapi-ardent-dev.koinmobility.com/kontrol',
            qa: 'https://konnectapi-ardent-qa.koinmobility.com/kontrol',
        }[env],
        encryption: {
            ID: "PLeQe0dmm3gc9gnYlvftYy14H5aaCpr3",
            SECRET: "wJRz98PKuKGGeXQA",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "ardent-bmm": {
        url: {
            qa: 'kontrol-ardent-bmm.koinmobility.com',
        },
        dist_id: {
            qa: 'E3A5UEBH3XF2KP'
        },
        api: {
            qa: 'https://konnectapi-ardent-bmm.koinmobility.com/kontrol'
        }[env],
        encryption: {
            ID: "PLeQe0dmm3gc9gnYlvftYy14H5aaCpr3",
            SECRET: "wJRz98PKuKGGeXQA",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "master": {
        url: {
            qa: 'kontrol-master-qa.koinpayments.com'
        },
        dist_id: {
            qa: 'E3T2S85AKWZAV'
        },
        api: {
            qa: 'https://konnectapi-master-qa.koinpayments.com/kontrol'
        }[env],
        encryption: {
            SERVICE: "KONTROL",
            ID: "KONTROLADMIN",
            SECRET: "fdda4cffda417e64dd8f8e2bb2e3814ef5f8dd55",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "lnw-sds": {
        url: {
            qa: 'kontrol-lnw-sds-cert.koinpayments.com'
        },
        dist_id: {
            qa: 'E1CZFMSJ85VCM6'
        },
        api: {
            qa: 'https://kontrolapi-lnw-sds-cert.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "PLeQe0dmm3gc9gnYlvftYy14H5aaCpr3",
            SECRET: "wJRz98PKuKGGeXQA",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "kgi-gli": {
        url: {
            dev: 'kontrol-kgi-gli-dev.koinpayments.io',
            qa: 'kontrol-kgi-gli-qa.koinpayments.io',
            uat: 'kontrol-kgi-gli-cert.koinpayments.com',
        },
        dist_id: {
            dev: 'E3I48L80BL7XMB',
            qa: 'E2TPEZS0JQMFKI',
            uat: 'E26DOGE92MDW77'
        },
        api: {
            dev: 'https://kontrol-kscv3-konami-dev.koinpayments.io/kontrol',
            qa: 'https://kontrol-kscv3-konami-qa.koinpayments.io/kontrol',
            uat: 'https://kontrol-kscv3-konami-gli-cert.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "PLeQe0dmm3gc9gnYlvftYy14H5aaCpr3",
            SECRET: "wJRz98PKuKGGeXQA",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "gli": {
        url: {
            qa: 'kontrol-gli-qa.koinpayments.com',
            uat: 'kontrol-kgi-gli-cert.koinpayments.com',
        },
        dist_id: {
            qa: 'E19WC805R952X7',
            uat: 'E26DOGE92MDW77'
        },
        api: {
            qa: 'https://kontrol-kscv3-konami-gli-qa.koinpayments.com/kontrol',
            uat: 'https://kontrol-kscv3-konami-gli-cert.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "PLeQe0dmm3gc9gnYlvftYy14H5aaCpr3",
            SECRET: "wJRz98PKuKGGeXQA",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "golden": {
        url: {
            qa: 'qa-synkros401005-kontrol.koinpayments.com',
            rc: 'rc-golden-kod2.koinpayments.com',
        },
        dist_id: {
            qa: 'EKFXGRW7HW71N',
            rc: 'E2MDZTLRMO8U4X',
        },
        api: {
            qa: 'https://qa-synkros401005-kontrolapi.koinpayments.com/kontrol',
            rc: 'https://rc-konnect-kontrol-golden.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "morongo": {
        url: {
            rc: 'rc-morongo-kod2.koinpayments.com',
        },
        dist_id: {
            rc: 'E3L0IYJN7CVFLG',
        },
        api: {
            rc: 'https://rc-konnect-kontrol-morongo.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "pauma": {
        url: {
            qa: 'qa-ellis42-kod2.koinpayments.com',
            prod: 'casinopauma-kod2.koinpayments.com',
        },
        dist_id: {
            qa: 'E2IB84G20RQJFT',
            prod: 'E2VV6ORTZPNFO2',
        },
        api: {
            qa: 'https://qa-konnect-kontrol-ellis42.koinpayments.com/kontrol',
            prod: 'https://konnect-kontrol-casinopauma.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "konami-gli": {
        url: {
            qa: 'qa-synkros4010r5-kod2.koinpayments.com'
        },
        dist_id: {
            qa: 'E3VKUXMBHWWZW5',
        },
        api: {
            qa: 'https://qa-konnect-kontrol-synkros4010r5.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "eclipse": {
        url: {
            local: 'localhost-eclipse-kod2.local',
            qa: 'qa-synkros3-kod2.koinmobility.com',
            prod: 'eclipse-kod2.koinpayments.com',
        },
        dist_id: {
            local: '',
            qa: 'E2HVLWY2Z8Y4VK',
            prod: 'EYCY5U0Q3PXWR',
        },
        api: {
            local: 'http://localhost:6900/kontrol',
            qa: 'https://qa-konnect-kontrol-synkros-3.koinpayments.com/kontrol',
            prod: 'https://konnect-kontrol-eclipse.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "baldinis": {
        url: {
            prod: 'baldinis-kod2.koinpayments.com',
        },
        dist_id: {
            prod: 'EYCY5U0Q3PXWR',
        },
        api: {
            prod: 'https://konnect-kontrol-baldinis.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "ellis": {
        url: {
            qa: 'qa-ellis-kod2.koinpayments.com',
        },
        dist_id: {
            qa: 'E2PPAOWLK75HWH',
        },
        api: {
            qa: 'https://qa-ellis-konnect-kontrol.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "twinpine": {
        url: {
            prod: 'twinpine-kod2.koinpayments.com',
        },
        dist_id: {
            prod: 'E1Z7NY83FNXLSN',
        },
        api: {
            prod: 'https://konnect-kontrol-twinpine.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "plaza": {
        url: {
            qa: 'konnect-plaza-qa.koinpayments.com'
        },
        dist_id: {
            qa: 'E1BFNJ2VCIW7U'
        },
        api: {
            qa: 'https://konnect-kontrolapi-plaza-qa.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "PLeQe0dmm3gc9gnYlvftYy14H5aaCpr3",
            SECRET: "wJRz98PKuKGGeXQA",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "lnw": {
        url: {
            dev: 'kontrol-lnw-dev.koinpayments.io',
            demo: 'kontrol-lnw-demo.koinpayments.io',
            qa: 'kontrol-cgi-lnw-qa.koinpayments.com',
            acsc: 'kontrol-cgi-lnw-acsc.koinpayments.com',
            itl: 'kontrol-lnw-itl.koinpayments.com',
            sds: 'kontrol-cgi-lnw-sds.koinpayments.com',
            uw: 'kontrol-lnw-uw-g2e.koinpayments.io',
            cert: 'cert-lnw-acsc-kod2.koinpayments.com',
            rc: 'rc-lnwlabacsc-kod2.koinpayments.com',
            prod: 'southpoint-kod2.koinpayments.com',
            macau: 'dashboard-konnect-demo.koinpayments.io',
            g2e: 'dashboard-demo-lnw-g2e.koinpayments.io',
            fra: "dashboard-demo-lnw-fra.koinpayments.io",
            aus: "dashboard-demo-lnw-aus.koinpayments.io",
            rsa: "dashboard-demo-lnw-rsa.koinpayments.io"
        },
        dist_id: {
            dev: 'E2YB7V82WWT69I',
            demo: 'E3ODNAE8E1E065',
            qa: 'E3ES4QY6Y13FYC',
            acsc: 'E1MJX2QHE7P0QZ',
            itl: 'E1OQV278MDVJ6Z',
            sds: 'E2RQ8IXJIVYVKO',
            uw: 'EIF0ES0ZC1KI1',
            cert: '',
            rc: '',
            prod: '',
            macau: "ETQJSVOWSVH84",
            g2e: "E1U0RD6BRFRJOK",
            fra: "EWLDR5ZKRTV3B",
            aus: "E2BZ6I4D2EZZ9Z",
            rsa: "E1BCAGIMV1MBHW"
        },
        api: {
            dev: 'https://kontrol-cgi-lnw-dev.koinpayments.io/kontrol',
            demo: 'https://kontrol-cgi-lnw-demo.koinpayments.io/kontrol',
            qa: 'https://kontrol-lnw-qa.koinpayments.com/kontrol',
            acsc: 'https://kontrol-lnw-acsc-gli.koinpayments.com/kontrol',
            itl: 'https://kontrol-cgi-lnw-itl.koinpayments.com/kontrol',
            sds: 'https://kontrol-lnw-sds-gli.koinpayments.com/kontrol',
            uw: 'https://kontrol-cgi-lnw-uw-g2e.koinpayments.io/kontrol',
            cert: 'https://kontrol-lnw-acsc-cert.koinpayments.com/kontrol',
            rc: 'https://rc-konnect-kontrol-lnwlabacsc.koinpayments.com/kontrol',
            prod: 'https://kontrol-southpoint.koinpayments.com/kontrol',
            macau: "https://demo-konnect-ksa-mcu.koinpayments.io/kontrol",
            g2e: 'https://demo-konnect-ksa-g2e.koinpayments.io/kontrol',
            fra: "https://demo-konnect-ksa-fra.koinpayments.io/kontrol",
            aus: "https://demo-konnect-ksa-aus.koinpayments.io/kontrol",
            rsa: "https://demo-konnect-ksa-rsa.koinpayments.io/kontrol"
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "lnw-kod2": {
        url: {
            qa: 'qa-lnw-kod2.koinpayments.com',
            cert: 'cert-lnw-acsc-kod2.koinpayments.com',
            rc: 'rc-lnwlabacsc-kod2.koinpayments.com',
            prod: 'southpoint-kod2.koinpayments.com'
        },
        dist_id: {
            qa: 'E3MUSWRMRQGV9X',
            cert: '',
            rc: '',
            prod: ''
        },
        api: {
            qa: 'https://qa-konnect-kontrol-lnwdevacsc.koinpayments.com/kontrol',
            cert: 'https://kontrol-lnw-acsc-cert.koinpayments.com/kontrol',
            rc: 'https://rc-konnect-kontrol-lnwlabacsc.koinpayments.com/kontrol',
            prod: 'https://kontrol-southpoint.koinpayments.com/kontrol'
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "konami-kod2": {
        url: {
            // qa: 'qa-synkros401005-kontrol.koinpayments.com',
            qa: 'qa-ellis42-kod2.koinpayments.com',
            cert: 'cert-synkros4direct-kod2.koinpayments.com',
        },
        dist_id: {
            // qa: 'EKFXGRW7HW71N',
            qa: 'E2IB84G20RQJFT',
            cert: 'E3KY006OVINC64',
        },
        api: {
            // qa: 'https://qa-synkros401005-kontrolapi.koinpayments.com/kontrol',
            qa: 'https://qa-konnect-kontrol-ellis42.koinpayments.com/kontrol',
            cert: 'https://cert-konnect-kontrol-synkros4direct.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "lnw-uw": {
        url: {
            dev: 'kontrolpanel-lnw-uw-dev.koinpayments.com'
        },
        dist_id: {
            dev: 'E1QWEAC4X1HB3N'
        },
        api: {
            dev: 'https://kontrolapi-lnw-uw-dev.koinpayments.com/kontrol'
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "axes": {
        url: {
            dev: 'kontrol-axes-demo.koinpayments.io'
        },
        dist_id: {
            dev: 'E17QPQRIKTP01L'
        },
        api: {
            dev: 'https://kontrol-axes-dev.koinpayments.io/kontrol',
        }[env],
        encryption: {
            ID: "PLeQe0dmm3gc9gnYlvftYy14H5aaCpr3",
            SECRET: "wJRz98PKuKGGeXQA",
            API_KEY: "ACS5PUXBZ3802Y25"
        }
    },
    "casinotrac": {
        url: {
            dev: 'dev-casinotrac-kod2.koinmobility.com'
        },
        dist_id: {
            dev: 'E18O69I76112SN'
        },
        api: {
            dev: 'https://inodev-casinotrac-konnect-kontrol.koinpayments.com/kontrol'
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "ellis42": {
        url: {
            qa: 'qa-ellis42-kod2.koinpayments.com'
        },
        dist_id: {
            qa: 'E2IB84G20RQJFT'
        },
        api: {
            qa: 'https://qa-konnect-kontrol-ellis42.koinpayments.com/kontrol'
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "kd-konami": {
        url: {
            qa: 'qa-synkros401005-kontrol.koinpayments.com',
            cert: 'cert-synkros4direct-kod2.koinpayments.com',
        },
        dist_id: {
            qa: 'EKFXGRW7HW71N',
            cert: 'E3KY006OVINC64',
        },
        api: {
            qa: 'https://qa-synkros401005-kontrolapi.koinpayments.com/kontrol',
            cert: 'https://cert-konnect-kontrol-synkros4direct.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "ocean": {
        url: {
            rc: 'rc-kontrol-ocean.koinpayments.com',
            qa: 'qa-ocean-kod2.koinpayments.com',
        },
        dist_id: {
            rc: '',
            qa: '',
        },
        api: {
            qa: 'https://qa-konnect-kontrol-ellis42.koinpayments.com/kontrol',
            rc: 'https://rc-ocean-kontrolapi.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "gli-422": {
        url: {
            cert: 'cert-synkros42-kod2.koinpayments.com',
        },
        dist_id: {
            cert: '',
        },
        api: {
            cert: 'https://cert-konnect-kontrol-synkros42.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    },
    "gli-r5": {
        url: {
            cert: 'cert-synkrosr5-kod2.koinpayments.com',
        },
        dist_id: {
            cert: '',
        },
        api: {
            cert: 'https://cert-konnect-kontrol-synkrosr5.koinpayments.com/kontrol',
        }[env],
        encryption: {
            ID: "",
            SECRET: "",
            API_KEY: ""
        }
    }
}

if (env != "docker") {
    if (env) {
        if (typeof s3[program] == "undefined") {
            return console.error('Program not defined.')
        }
        if (typeof s3[program]['url'][env] == "undefined") {
            return console.error('No s3 bucket defined.')
        }
    }
}

const actions = {
    dev: `yarn run:web`,
    serve: `ng serve --configuration ${env} --optimization=false`,
    build: `ng build -c=${env} --output-hashing=all`,
    sync: `aws s3 sync ./dist s3://${s3[program].url[env]} --delete --profile=koin`,
    invalidate: `aws cloudfront create-invalidation --distribution-id ${s3[program].dist_id[env]} --paths "/index.html" --profile=koin`,
    zip: `cd dist && zip -r \"../${s3[program].url[env].replace('.koinpayments.com', '')}-$(date +'%Y%m%d')-$(git rev-parse --short HEAD).zip\" * && cd ..`,
    upload: `aws s3 cp \"${s3[program].url[env].replace('.koinpayments.com', '')}-$(date +'%Y%m%d')-$(git rev-parse --short HEAD).zip\" s3://koin-update-bucket/buckets/${s3[program].url[env]}/ --profile koin && echo \"UPLOADED TO: s3://koin-update-bucket/buckets/${s3[program].url[env]}/${s3[program].url[env].replace('.koinpayments.com', '')}-$(date +'%Y%m%d')-$(git rev-parse --short HEAD).zip\"`
}

if (typeof actions[action] == "undefined") {
    return console.error('Command not found.')
}
let buildConf = (_options) => { }

if (action == 'sync') {
    // "ng build -c=dev && aws s3 sync ./dist s3://ellisdashboard-dev.markertrax.io && aws cloudfront create-invalidation --distribution-id ERCI4CJ5U5UIO --paths /*"
    action = `yarn kod ${program} build ${env} && ${actions[action]}` + (s3[program].dist_id ? ` && yarn kod ${program} invalidate ${env}` : ``)
}
else if (action == 'upload') {
    action = `yarn kod ${program} zip ${env} && ${actions[action]}`
}
else if (action == 'zip') {
    action = `yarn kod ${program} build ${env} && ${actions[action]}`
}
else {
    action = actions[action]
}


var options = {
    encoding: 'utf8',
    shell: true,
    env: {
        ...process.env,
        NODE_OPTIONS: '--openssl-legacy-provider'
    }
};
var path = `src/assets/config/env.${env}.json`
const kdList = ["kd-konami", "konami-kod2"];
const IS_KD = kdList.includes(program);

// Create forwarding import to active branding mixins (preserves relative URL paths)
fs.writeFileSync('src/branding/_active.scss', `@import '${program}/mixins.scss';\n`, 'utf8');

if (env && env !== "docker") {
    fs.writeFileSync('.env', '', 'utf8');
    fs.appendFileSync('.env', `\nENV=${env}`);
    fs.appendFileSync('.env', `\nBASE_URL=${s3[program].api}`);
    fs.appendFileSync('.env', `\nCLIENT_KEY=${program}`);

    fse.copySync(`src/branding/${program}/config`, `src/assets/config`, { overwrite: true }, (err) => {
        if (err) throw err;
    });

    jsonReader(path, (err, environment) => {
        if (err) {
            console.log("Error reading file:", err);
            return;
        }
        environment.env = `${env}`;
        environment.endPoint = `${s3[program].api}`;
        environment.isKD = IS_KD;
        if (s3[program].encryption) {
            environment.ENCRYPTION_ID = s3[program].encryption.ID;
            environment.ENCRYPTION_SECRET = s3[program].encryption.SECRET;
            environment.API_KEY = s3[program].encryption.API_KEY;
        }
        fs.writeFile(path, JSON.stringify(environment, null, 2), (err) => {
            if (err) {
                console.log('Failed to write updated data to file');
                return;
            }
        });
        fs.writeFile(`src/assets/config/env.${env}.json`, JSON.stringify(environment, null, 2), err => {
            if (err) console.log("Error writing file:", err);
        });
        fs.writeFile(`src/assets/config/env.json`, JSON.stringify(environment, null, 2), err => {
            if (err) console.log("Error writing file:", err);
        });
    });

    fse.copyFile(`src/branding/${program}/images/favicon.png`, `src/favicon.png`, (err) => {
        if (err) throw err;
    });
    fse.copySync(`src/branding/${program}/images/`, `src/assets/images`, { overwrite: true }, (err) => {
        if (err) throw err;
    });


}
buildConf(options);
var cmd = `${action}`
console.log(cmd)
let child = execSync(cmd, options);
child.stdout.on('data', function (data) {
    console.log(data.toString());
});

function jsonReader(filePath, cb) {
    fs.readFile(filePath, (err, fileData) => {
        if (err) {
            return cb && cb(err);
        }
        try {
            const object = JSON.parse(fileData);
            return cb && cb(null, object);
        } catch (err) {
            return cb && cb(err);
        }
    });
}