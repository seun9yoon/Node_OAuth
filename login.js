// const { default: axios } = require("axios")

const kakaoLoginButton = document.querySelector('#kakao')
const naverLoginButton = document.querySelector('#naver')
const userImage = document.querySelector('img')
const userName = document.querySelector('#user_name')
const logoutButton = document.querySelector('#logout_button')

let currentOAuthService = ''

const redirectUri = 'http://127.0.0.1:5500'

const kakaoClientId = window.env.kakaoId
let kakaoAccessToken = ''

const naverClientId = window.env.naverId
const naverClientSecret = window.env.naverSecret
const naverSecret = window.env.Secret
let naverAccessToken = ''

function renderUserInfo (imgUrl, name) {
    userImage.src = imgUrl
    userName.textContent = name
}

kakaoLoginButton.onclick = () => {
    location.href = `https://kauth.kakao.com/oauth/authorize?client_id=${kakaoClientId}&redirect_uri=${redirectUri}&response_type=code`
}

naverLoginButton.onclick = () => {
    location.href = `https://nid.naver.com/oauth2.0/authorize?client_id=${naverClientId}&response_type=code&redirect_uri=${redirectUri}&state=${naverSecret}`
}

window.onload = () => {
    const url = new URL(location.href)
    const urlParams = url.searchParams
    const authorizationCode = urlParams.get('code')
    const naverState = urlParams.get('state')
    

    if(authorizationCode){
        if(naverState){
            axios.post('http://localhost:3000/naver/login', {authorizationCode})
            .then(res => {
                naverAccessToken = res.data
                return axios.post('http://localhost:3000/naver/userinfo', {naverAccessToken})
            })
            .then(res =>{
                renderUserInfo(res.data.profile_image, res.data.name)
                currentOAuthService = 'naver'
            })
        }else{
            axios.post('http://localhost:3000/kakao/login', {authorizationCode})
                .then(res => {
                kakaoAccessToken = res.data;
                return axios.post('http://localhost:3000/kakao/userinfo', {kakaoAccessToken})
                })
                .then(res => {
                    renderUserInfo(res.data.profile_image, res.data.nickname)
                    currentOAuthService = 'kakao'
                })
        }
    }
}

logoutButton.onclick = () => {
    if(currentOAuthService === 'kakao'){
        axios.delete('http://localhost:3000/kakao/logout', {
            data: {kakaoAccessToken}
        })
        .then(res => {
            console.log(res.data)
            renderUserInfo('','')
        })
    }else{
        axios.delete('http://localhost:3000/naver/logout', {
            data: {naverAccessToken}
        })
        .then(res => {
            console.log(res.data)
            renderUserInfo('','')
        })
    }

}