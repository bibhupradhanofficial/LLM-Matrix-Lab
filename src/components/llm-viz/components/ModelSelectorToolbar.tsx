import React from 'react';
import { useProgramState } from '../Sidebar';
import clsx from 'clsx';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExpand, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { Vec3 } from '@/src/utils/vector';
import { Mat4f } from '@/src/utils/matrix';

export const ModelSelectorToolbar: React.FC<{
}> = () => {
    let progState = useProgramState();

    function makeButton(egIndex: number) {

        let example = progState.examples[egIndex] ?? progState.mainExample;

        let isEnabled = example.enabled;
        let isActive = progState.currExampleId === egIndex;

        function handleClick() {
            if (!isEnabled) {
                example.enabled = true;
            }
            progState.currExampleId = egIndex;
            progState.camera.desiredCamera = example.camera;
            progState.markDirty();
        }

        return <div className={clsx('m-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-all duration-150 cursor-pointer shadow-xs select-none', isActive ? 'bg-[#171717] text-white border-[#171717]' : 'bg-white text-[#171717] border-[#ebebeb] hover:bg-[#fafafa] hover:border-[#a1a1a1]')} onClick={handleClick}>
            {example.name}
        </div>;
    }

    function onExpandClick() {
        let example = progState.examples[progState.currExampleId] ?? progState.mainExample;
        progState.camera.desiredCamera = example.camera;
        progState.markDirty();
    }

    function onMagnifyClick() {
        let example = progState.examples[progState.currExampleId] ?? progState.mainExample;
        let layout = example.layout ?? progState.layout;

        // new Vec3(3.347, 48.000, -2.634), new Vec3(270.000, 4.500, 1.199)

        // new Vec3(-1.771, 0.750, -4.470), new Vec3(270.000, 4.500, 0.739)

        let obj = layout.residual0;
        let modelTarget = new Vec3(obj.x, obj.y, obj.z);
        let modelMtx = progState.camera.modelMtx.mul(Mat4f.fromTranslation(example.offset))

        let center = modelMtx.mulVec3Proj(modelTarget);
        let zoom = progState.currExampleId === -1 ? 0.7 : 4;
        progState.camera.desiredCamera = {
            center, angle: new Vec3(270, 4.5, zoom),
        };
        progState.markDirty();

    }

    return <div className='absolute top-2 left-2 flex flex-col z-20 font-sans'>
        <div className='flex flex-row flex-wrap items-center'>
            {makeButton(0)}
            {makeButton(-1)}
            {makeButton(1)}
            {makeButton(2)}
        </div>
        <div className='flex flex-row items-center mt-0.5'>
            <div className={clsx('m-1.5 p-2 bg-white text-[#171717] border border-[#ebebeb] min-w-[2.25rem] h-[2.25rem] flex items-center justify-center rounded-full shadow-xs transition-all duration-150 cursor-pointer hover:bg-[#171717] hover:text-white hover:border-[#171717]')} onClick={onExpandClick} title="Fit View">
                <FontAwesomeIcon icon={faExpand} className="w-3.5 h-3.5" />
            </div>
            <div className={clsx('m-1.5 p-2 bg-white text-[#171717] border border-[#ebebeb] min-w-[2.25rem] h-[2.25rem] flex items-center justify-center rounded-full shadow-xs transition-all duration-150 cursor-pointer hover:bg-[#171717] hover:text-white hover:border-[#171717]')} onClick={onMagnifyClick} title="Zoom Focus">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="w-3.5 h-3.5" />
            </div>
        </div>
    </div>;

};
