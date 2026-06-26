"use client";
import Bottun from "@/public/assets/butt-home.png";
import Box from "@/public/assets/box2.png";
import XButton from "@/public/assets/X.png";
import { useEffect, useState } from "react";
import { Form, Input, Button } from 'antd';
import axios from "axios";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { loginSchema, registerSchema } from "@/lib/validations";
import { Si42 } from "react-icons/si";

type RegisterOk = { validation: true };

type LoginOk = { validation: true; token: string };
type LoginFail = { validation: false };

export default function Login() {

  const [on, setOn] = useState(1);
  const [blurEff, setBlurEff] = useState("0px");
  const [errMessage, setErrMessage] = useState("");
  const router = useRouter();

  const onFinishL = async (values: { username: string; password: string }) => {
    setErrMessage("");

    const result = loginSchema.safeParse(values);
    if (!result.success) {
      setErrMessage(result.error.errors[0].message);
      return;
    }

    try {
      const res = await api.post<LoginOk | LoginFail>(
        "/login",
        result.data, { withCredentials: true, });

      if (!res.data.validation) {
        setErrMessage("incorrect username or password");
        return;
      }

      router.push("/home");
      router.refresh();
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response?.data?.validation === false) {
          setErrMessage(`Error: ${error.response.data.error}`);
          return;
        }
      }
    }
  };

  const onFinishR = async (values: {
    username: string;
    email: string;
    password: string;
    confirm_password: string;
  }) => {
    setErrMessage("");

    const result = registerSchema.safeParse(values);
    if (!result.success) {
      setErrMessage(result.error.errors[0].message);
      return;
    }

    try {
      const res = await api.post<RegisterOk>(
        "/register",
        result.data, { withCredentials: true, }
      );

      if (res.data.validation) setOn(1);
      else setErrMessage("failed, try again");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response?.data?.validation === false) {
          setErrMessage(`Error: ${error.response.data.error}`);
          return;
        }
      }
    }
  };

  return (
    <div className="flex justify-center items-center relative h-screen w-full">

      <div className="flex justify-center items-end bg-no-repeat bg-cover bg-center h-screen w-full"
        style={{
          backgroundImage: `url('/assets/bg_982a9cfb.jpg')`,
          filter: `blur(${blurEff})`
        }}>
      </div>


      {on !== 0 ? on === 1 ?
        (<Form
          name="normal_login"
          style={{
            backgroundImage: `url('${Box.src}')`,
            backgroundSize: '100% 100%',
          }}
          className="w-[90%] sm:w-3/4 md:w-1/2 max-w-lg min-w-[280px] min-h-[60px] h-auto z-40 rounded-lg absolute left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-[25%] top-1/2 -translate-y-1/2 bg-no-repeat p-4 sm:p-6 md:p-8 lg:p-12"
          initialValues={{
            remember: true,
          }}
          onFinish={onFinishL}>

          <button
            type="button"
            onClick={() => { setOn(0); setBlurEff("0px"); setErrMessage(""); }}
            className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-10 sm:h-10 hover:scale-110 transition-transform duration-200 z-10"
          >
            <img src={XButton.src} alt="Close" className="w-full h-full object-contain" />
          </button>


          <div className="absolute left-1/2 -translate-x-1/2 -top-[25px] sm:-top-[35px] md:-top-[45px] z-50">
            <img src="/assets/cardcrase.png" alt="CardCrase" className="h-[80px] sm:h-[100px] md:h-[120px] object-contain" />
          </div>


          <div className="h-[25px] sm:h-[30px] md:h-[40px] mb-4 sm:mb-5 md:mb-6"></div>

          {errMessage && (
            <div className="mb-4 p-2 bg-[rgba(218,8,130,0.2)] border border-[#da0882] rounded-lg">
              <p className="font-bebas text-[#da0882] text-[14px] sm:text-[16px] text-center">{errMessage}</p>
            </div>
          )}

          <div>
            <Form.Item name="username" rules={[{ required: true, message: '' }]}>
              <Input className="mb-3 h-10 sm:h-12 w-full pl-4 !bg-slate-800 rounded-lg border-2 border-white/20 focus:border-[#a7f641] hover:!bg-slate-800 font-bebas text-[16px] sm:text-[18px] !text-white placeholder:!text-[#d5cccc]" placeholder="USERNAME" type="text" />
            </Form.Item>
            <Form.Item name="password" rules={[{ required: true, message: '' }]}>
              <Input className="mb-3 h-10 sm:h-12 w-full pl-4 bg-slate-800 rounded-lg border-2 border-white/20 focus:border-[#a7f641] font-bebas text-[16px] sm:text-[18px] text-white placeholder:text-[#d5cccc]" placeholder="PASSWORD" type="password" />
            </Form.Item>


            <div className="flex justify-center mt-4">
              <Button
                htmlType="submit"
                className="py-2 sm:py-2.5 md:py-3 px-4 sm:px-6 md:px-8 rounded-lg border-2 border-[#a7f641] transition-all duration-300 bg-[url('/assets/butt.png')] bg-cover bg-center bg-no-repeat shadow-[0_0_15px_rgba(167,246,65,0.5)] hover:shadow-[0_0_20px_rgba(167,246,65,0.7)]"
              >
                <span className="font-bebas text-[18px] sm:text-[22px] md:text-[26px] text-black leading-none">
                  LOGIN
                </span>
              </Button>
            </div>
          </div>
        </Form>)
        : (<Form
          style={{
            backgroundImage: `url('${Box.src}')`,
            backgroundSize: '100% 100%',
          }}
          className="w-[90%] sm:w-3/4 md:w-1/2 max-w-lg min-w-[280px] min-h-[60px] h-auto z-40 rounded-lg absolute left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-[25%] top-1/2 -translate-y-1/2 bg-no-repeat p-4 sm:p-6 md:p-8 lg:p-12"
          name="normal_login"
          initialValues={{
            remember: true,
          }}
          onFinish={onFinishR}>

          <button
            type="button"
            onClick={() => { setOn(0); setBlurEff("0px"); setErrMessage(""); }}
            className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-10 sm:h-10 hover:scale-110 transition-transform duration-200 z-10"
          >
            <img src={XButton.src} alt="Close" className="w-full h-full object-contain" />
          </button>


          <div className="absolute left-1/2 -translate-x-1/2 -top-[25px] sm:-top-[35px] md:-top-[45px] z-50">
            <img src="/assets/cardcrase.png" alt="CardCrase" className="h-[80px] sm:h-[100px] md:h-[120px] object-contain" />
          </div>


          <div className="h-[25px] sm:h-[30px] md:h-[40px] mb-4 sm:mb-5 md:mb-6"></div>

          {errMessage && (
            <div className="mb-4 p-2 bg-[rgba(218,8,130,0.2)] border border-[#da0882] rounded-lg">
              <p className="font-bebas text-[#da0882] text-[14px] sm:text-[16px] text-center">{errMessage}</p>
            </div>
          )}

          <div>
            <Form.Item name="username" rules={[{ required: true, message: '' }]}>
              <Input className="mb-3 h-10 sm:h-12 w-full pl-4 bg-slate-800 rounded-lg border-2 border-white/20 focus:border-[#a7f641] font-bebas text-[16px] sm:text-[18px] text-white placeholder:text-[#d5cccc]" placeholder="USERNAME" type="text" />
            </Form.Item>
            <Form.Item name="email" rules={[{ required: true, message: '' }]}>
              <Input className="mb-3 h-10 sm:h-12 w-full pl-4 bg-slate-800 rounded-lg border-2 border-white/20 focus:border-[#a7f641] font-bebas text-[16px] sm:text-[18px] text-white placeholder:text-[#d5cccc]" placeholder="EMAIL" type="text" />
            </Form.Item>
            <Form.Item name="password" rules={[{ required: true, message: '' }]}>
              <Input className="mb-3 h-10 sm:h-12 w-full pl-4 bg-slate-800 rounded-lg border-2 border-white/20 focus:border-[#a7f641] font-bebas text-[16px] sm:text-[18px] text-white placeholder:text-[#d5cccc]" placeholder="PASSWORD" type="password" />
            </Form.Item>
            <Form.Item name="confirm_password" rules={[{ required: true, message: '' }]}>
              <Input className="mb-3 h-10 sm:h-12 w-full pl-4 bg-slate-800 rounded-lg border-2 border-white/20 focus:border-[#a7f641] font-bebas text-[16px] sm:text-[18px] text-white placeholder:text-[#d5cccc]" placeholder="CONFIRM PASSWORD" type="password" />
            </Form.Item>


            <div className="flex justify-center mt-4">
              <Button
                htmlType="submit"
                className="py-2 sm:py-2.5 md:py-3 px-4 sm:px-6 md:px-8 rounded-lg border-2 border-[#a7f641] transition-all duration-300 bg-[url('/assets/butt.png')] bg-cover bg-center bg-no-repeat shadow-[0_0_15px_rgba(167,246,65,0.5)] hover:shadow-[0_0_20px_rgba(167,246,65,0.7)]"
              >
                <span className="font-bebas text-[18px] sm:text-[22px] md:text-[26px] text-black leading-none">
                  SIGNUP
                </span>
              </Button>
            </div>
          </div>
        </Form>) : null}

      <div className="flex flex-col items-center md:items-start absolute z-30 left-1/2 -translate-x-1/2 md:left-[5%] md:translate-x-0 bottom-[5%] sm:bottom-[10%] md:bottom-[36%]">

        <div className="mb-3">
          <button onClick={() => { setOn(1); setBlurEff("0px") }}>
            <div className="hover:text-[#a7f641] flex justify-center items-center bg-contain bg-no-repeat bg-center w-[160px] sm:w-[180px] md:w-[200px] h-[40px] sm:h-[45px] md:h-[50px]"
              style={{ backgroundImage: `url('${Bottun.src}')` }}>
              <span className="font-bebas text-[16px] sm:text-[20px] md:text-[28px] text-black drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]">LOGIN</span>
            </div>
          </button>
        </div>


        <div className="mb-4">
          <button onClick={() => { setOn(2); setBlurEff("0px") }}>
            <div className="hover:text-[#a7f641] flex justify-center items-center bg-contain bg-no-repeat bg-center w-[160px] sm:w-[180px] md:w-[200px] h-[40px] sm:h-[45px] md:h-[50px]"
              style={{ backgroundImage: `url('${Bottun.src}')` }}>
              <span className="font-bebas text-[16px] sm:text-[20px] md:text-[28px] text-black drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]">SIGNUP</span>
            </div>
          </button>
        </div>


        <div className="flex items-center w-[160px] sm:w-[180px] md:w-[200px] mb-3 sm:mb-4">
          <div className="flex-1 h-[1px] bg-white/50"></div>
          <span className="mx-3 font-bebas text-white text-[16px] drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]">OR</span>
          <div className="flex-1 h-[1px] bg-white/50"></div>
        </div>


        <div className="flex justify-center w-[110px] sm:w-[160px] md:w-[200px]">
          <button
            type="button"
            onClick={() => window.location.href = process.env.NEXT_PUBLIC_INTRA_URL_CL!}
            className="flex items-center justify-center gap-1.5 sm:gap-2 w-[110px] sm:w-[160px] md:w-[200px] h-[30px] sm:h-[40px] md:h-[45px] bg-black rounded-lg hover:scale-105 transition-all duration-300 border border-white/20"
          >
            <Si42 className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
            <span className="font-bebas text-[11px] sm:text-[14px] md:text-[18px] text-white">LOGIN WITH 42</span>
          </button>
        </div>
      </div>
    </div>
  );
}