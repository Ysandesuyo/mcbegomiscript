import {ButtonState, InputButton, ScoreboardIdentityType, system, world} from "@minecraft/server";
import { ActionFormData, ActionFormResponse } from "@minecraft/server-ui";



world.afterEvents.itemUse.subscribe((ev)=>{
  if(ev.itemStack.typeId==="nk:menustick"){
    const mainmenuform = new ActionFormData()
  .title("メインメニュー")
  .body("以下のメニューから選択してください。")
  .button("ゴミモード切替")
  .button("バン食中毒者数確認");
    mainmenuform.show(ev.source).then((res)=>{
      if(res.canceled){
        return;
      }else{
        switch(res.selection){
          case 0:
            const bool = ev.source.getDynamicProperty("hasGomimode")?true:false;
            
                ev.source.setDynamicProperty("hasGomimode",bool?false:true);
                ev.source.sendMessage(`ゴミモードを${bool?"無効":"有効"}にしました。`);
            
            break;
          case 1:
            ev.source.sendMessage(`現在の累計バン食中毒者数は ${world.getDynamicProperty("breadchudoku")?world.getDynamicProperty("breadchudoku"):0} 人です。`);
            break;
        }
      }
    })
  }
})


world.beforeEvents.chatSend.subscribe((ev)=>{
  if((ev.message.includes("しね")||ev.message.includes("死ね")||ev.message.includes("4ね")||ev.message.includes("４ね")||ev.message.includes("シネ")||ev.message.includes("ｼﾈ")) && !ev.message.includes("です")){
    
    ev.cancel = true;
    if(ev.sender.getDynamicProperty("hasGomimode")){
      system.run(()=>{
      ev.sender.sendMessage("お前が死ね");
      ev.sender.kill();
      world.getAllPlayers().forEach((pl)=>{
        if(pl.id!==ev.sender.id){
          pl.sendMessage(`${ev.sender.name}が死ねって言いました、ひどくないですか！？殺しておきました！`);
        }
      })
    });
    }else{
      system.run(()=>{
      ev.sender.sendMessage("そんなひどい言葉使っちゃだめですよ！");
      ev.sender.addEffect("poison",25,{"amplifier":0,"showParticles":false});
      world.getAllPlayers().forEach((pl)=>{
        if(pl.id!==ev.sender.id){
          pl.sendMessage(`${ev.sender.name}が死ねって言いました、ひどくないですか！？`);
        }
      })
    });
    }
  }else if(ev.message==="gomimode"){
    const bool = ev.sender.getDynamicProperty("hasGomimode")?true:false;
    ev.cancel = true;
    system.run(()=>{
        ev.sender.setDynamicProperty("hasGomimode",bool?false:true);
        ev.sender.sendMessage(`ゴミモードを${bool?"無効":"有効"}にしました。`);
      
    });
  }else if(ev.message === "majideallresetsimasu"){
    ev.cancel = true;
    if(ev.sender.name==="CQDX599"){
      world.clearDynamicProperties()
      world.getAllPlayers().forEach((pl)=>{
        pl.clearDynamicProperties();
      });
      system.run(()=>{
        ev.sender.sendMessage("全リセットしました。");
      })
    }
  }else if(ev.message === "chudoku"){
    ev.cancel = true;
    system.run(()=>{
      ev.sender.sendMessage(`現在の累計バン食中毒者数は ${world.getDynamicProperty("breadchudoku")?world.getDynamicProperty("breadchudoku"):0} 人です。`);
    })
  }else if(ev.message === "test"){
    ev.cancel = true;
    system.run(()=>{
      ev.sender.applyKnockback({x:0,z:0},-50)
    })
    
  }
});

world.afterEvents.itemCompleteUse.subscribe((ev)=>{
  if(ev.itemStack.typeId==="nk:banbread"){
    if(ev.source.getDynamicProperty("hasGomimode")){
      ev.source.kill();
    }else{
      ev.source.addEffect("poison",65,{"amplifier":255,"showParticles":false});
    }
    system.run(()=>{
      world.setDynamicProperty("breadchudoku",world.getDynamicProperty("breadchudoku")?world.getDynamicProperty("breadchudoku")+1:1);
    })
  }
})

world.afterEvents.playerButtonInput.subscribe((ev)=>{
  const blkloc = ev.player.location;
  if(world.getDimension(ev.player.dimension.id).getBlock(blkloc).typeId === "minecraft:heavy_weighted_pressure_plate"){
    if(ev.button===InputButton.Jump && ev.newButtonState === ButtonState.Pressed){
      const topmost = world.getDimension(ev.player.dimension.id).getTopmostBlock(blkloc);
      
      let targetY = blkloc.y+3;
      
      while(topmost.y + 1 >= targetY){
        blkloc.y = targetY;
        const targetBlock = world.getDimension(ev.player.dimension.id).getBlock(blkloc);
        if(targetBlock.typeId === "minecraft:heavy_weighted_pressure_plate"){
          ev.player.teleport(blkloc);
          break;
        }
        targetY++;
      }
    }else if(ev.button===InputButton.Sneak && ev.newButtonState === ButtonState.Pressed){
      
      let targetY = blkloc.y - 3;
      while(-64.1 <= targetY){
        blkloc.y = targetY;
        const targetBlock = world.getDimension(ev.player.dimension.id).getBlock(blkloc);
        if(targetBlock.typeId === "minecraft:heavy_weighted_pressure_plate"){
          ev.player.teleport(blkloc);
          break;
        }
        targetY--;
      }
    }
  }
});
